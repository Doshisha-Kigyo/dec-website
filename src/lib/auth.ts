import { adminAuth, adminDb } from "./firebase-admin";
import type { UserRole } from "../types/index";

interface SessionUser {
  uid: string;
  email: string;
  role: UserRole | null;
}

export async function verifySession(
  cookie: string,
): Promise<SessionUser | null> {
  if (!adminAuth || !adminDb) return null;

  try {
    const decoded = await adminAuth.verifySessionCookie(cookie, true);
    const role = await getUserRole(decoded.uid);

    return {
      uid: decoded.uid,
      email: decoded.email ?? "",
      role,
    };
  } catch {
    return null;
  }
}

export async function getUserRole(uid: string): Promise<UserRole | null> {
  if (!adminDb) return null;

  const doc = await adminDb.collection("users").doc(uid).get();
  if (!doc.exists) return null;

  const data = doc.data();
  const role = data?.role;
  if (role === "admin" || role === "editor") return role;
  return null;
}

export async function setUserRole(uid: string, role: UserRole): Promise<void> {
  if (!adminAuth || !adminDb) {
    throw new Error("[auth] Admin SDK not initialized");
  }

  await adminDb.collection("users").doc(uid).update({ role });
  await adminAuth.setCustomUserClaims(uid, { role });
}

export async function createSessionCookie(
  idToken: string,
  expiresIn: number,
): Promise<string> {
  if (!adminAuth) {
    throw new Error("[auth] Admin SDK not initialized");
  }

  return adminAuth.createSessionCookie(idToken, { expiresIn });
}

export async function revokeRefreshTokens(uid: string): Promise<void> {
  if (!adminAuth) return;
  await adminAuth.revokeRefreshTokens(uid);
}

export async function verifyIdToken(idToken: string) {
  if (!adminAuth) {
    throw new Error("[auth] Admin SDK not initialized");
  }

  return adminAuth.verifyIdToken(idToken);
}
