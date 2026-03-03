import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase-client";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageError";
  }
}

function generateUUID(): string {
  return crypto.randomUUID();
}

function getExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/svg+xml": ".svg",
  };
  return map[mimeType] ?? "";
}

export async function uploadImage(file: File, path: string): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new StorageError(
      `File size ${(file.size / 1024 / 1024).toFixed(1)}MB exceeds limit of 5MB`,
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new StorageError(
      `File type "${file.type}" is not allowed. Allowed: jpeg, png, webp, svg+xml`,
    );
  }

  const ext = getExtension(file.type);
  const filename = `${generateUUID()}${ext}`;
  const fullPath = `${path}/${filename}`.replace(/\/+/g, "/");

  const storageRef = ref(storage, fullPath);
  await uploadBytes(storageRef, file, { contentType: file.type });

  return getDownloadURL(storageRef);
}
