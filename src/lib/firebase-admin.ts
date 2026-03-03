import {
  initializeApp,
  cert,
  getApps,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

function getAdminApp() {
  if (getApps().length > 0) return getApps()[0];

  const keyJson = import.meta.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!keyJson) {
    console.warn(
      "[firebase-admin] FIREBASE_SERVICE_ACCOUNT_KEY is not set. Admin SDK features will be unavailable.",
    );
    return null;
  }

  try {
    const serviceAccount = JSON.parse(keyJson) as ServiceAccount;
    return initializeApp({ credential: cert(serviceAccount) });
  } catch (e) {
    console.error(
      "[firebase-admin] Failed to initialize:",
      e instanceof Error ? e.message : "unknown error",
    );
    return null;
  }
}

const app = getAdminApp();

export const adminAuth = app ? getAuth(app) : null;
export const adminDb = app ? getFirestore(app) : null;
export const adminStorage = app ? getStorage(app) : null;
export const isAdminInitialized = app !== null;
