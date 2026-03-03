import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import type { UserRole } from "../types/index";

// ─── Firebase Init ──────────────────────────────────────────────────

const firebaseConfig = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// ─── Auth ───────────────────────────────────────────────────────────

export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await credential.user.getIdToken();

  // Exchange ID token for session cookie via API
  const response = await fetch("/api/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) {
    throw new Error("Session creation failed");
  }

  return credential.user;
}

export async function signOutUser() {
  await fetch("/api/auth/signout", { method: "POST" });
  await firebaseSignOut(auth);
}

export function getCurrentUser(): Promise<FirebaseUser | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

export function getUserRole(user: FirebaseUser): Promise<UserRole> {
  return user.getIdTokenResult().then((result) => {
    return (result.claims.role as UserRole) || "editor";
  });
}

// ─── Firestore CRUD ─────────────────────────────────────────────────

function convertTimestamps(data: DocumentData): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value === "object" && "toDate" in value) {
      result[key] = (value as { toDate: () => Date }).toDate();
    } else {
      result[key] = value;
    }
  }
  return result;
}

export async function getDocuments<T>(
  collectionName: string,
  orderField = "createdAt",
  filters?: {
    field: string;
    op: "==" | "!=" | "<" | ">" | "<=" | ">=";
    value: unknown;
  }[],
): Promise<(T & { id: string })[]> {
  let q = query(collection(db, collectionName), orderBy(orderField, "desc"));

  if (filters) {
    const constraints = filters.map((f) => where(f.field, f.op, f.value));
    q = query(
      collection(db, collectionName),
      ...constraints,
      orderBy(orderField, "desc"),
    );
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...convertTimestamps(d.data()),
  })) as (T & { id: string })[];
}

export async function getDocument<T>(
  collectionName: string,
  id: string,
): Promise<(T & { id: string }) | null> {
  const docRef = doc(db, collectionName, id);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) return null;
  return {
    id: snapshot.id,
    ...convertTimestamps(snapshot.data()),
  } as T & { id: string };
}

export async function createDocument<T extends Record<string, unknown>>(
  collectionName: string,
  data: T,
  customId?: string,
): Promise<string> {
  const docData = {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (customId) {
    const docRef = doc(db, collectionName, customId);
    await setDoc(docRef, docData);
    return customId;
  }

  const docRef = doc(collection(db, collectionName));
  await setDoc(docRef, docData);
  return docRef.id;
}

export async function updateDocument<T extends Record<string, unknown>>(
  collectionName: string,
  id: string,
  data: Partial<T>,
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(
  collectionName: string,
  id: string,
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await deleteDoc(docRef);
}

// ─── Storage ────────────────────────────────────────────────────────

export async function uploadImage(path: string, file: File): Promise<string> {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  if (file.size > MAX_SIZE) {
    throw new Error("File size exceeds 5MB limit");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Invalid file type. Allowed: JPEG, PNG, WebP, GIF");
  }

  const mimeToExt: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const uuid = crypto.randomUUID();
  const ext = mimeToExt[file.type] ?? "jpg";
  const fullPath = `${path}/${uuid}.${ext}`;

  const storageRef = ref(storage, fullPath);
  await uploadBytes(storageRef, file, {
    contentType: file.type,
  });

  return getDownloadURL(storageRef);
}

export async function deleteImage(url: string): Promise<void> {
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch {
    // Image may already be deleted
    console.warn("Failed to delete image:", url);
  }
}

// ─── Build Trigger ──────────────────────────────────────────────────

export async function triggerBuild(): Promise<void> {
  const response = await fetch("/api/revalidate", {
    method: "POST",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(
      (data as { error?: string }).error || "Build trigger failed",
    );
  }
}
