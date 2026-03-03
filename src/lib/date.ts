/**
 * Convert Firestore Timestamp or Date to a JS Date.
 * Firestore returns Timestamps with toDate(), but after serialization
 * it may appear as an ISO string or seconds-based object.
 */
export function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string") return new Date(value);
  // Firestore Timestamp-like objects: { seconds: number, nanoseconds: number }
  if (
    value &&
    typeof value === "object" &&
    "seconds" in value &&
    typeof (value as Record<string, unknown>).seconds === "number"
  ) {
    return new Date((value as { seconds: number }).seconds * 1000);
  }
  // Firestore Timestamp with toDate()
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as Record<string, unknown>).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return new Date();
}

/**
 * Format a date as Japanese string: "2026年3月2日"
 */
export function formatDateJa(value: unknown): string {
  const date = toDate(value);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format a date as "2026年3月2日(日)" with day of week
 */
export function formatDateWithDayJa(value: unknown): string {
  const date = toDate(value);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

/**
 * Format a date as ISO string for structured data (YYYY-MM-DD)
 */
export function formatISODate(value: unknown): string {
  const date = toDate(value);
  return date.toISOString();
}

/**
 * Format time: "14:00"
 */
export function formatTimeJa(value: unknown): string {
  const date = toDate(value);
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
