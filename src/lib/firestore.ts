import { adminDb } from "./firebase-admin";
import type {
  Article,
  Event,
  Member,
  Sponsor,
  SiteSettings,
} from "../types/index";

function getCollection(name: string) {
  if (!adminDb) {
    throw new Error(
      `[firestore] Admin SDK not initialized. Set FIREBASE_SERVICE_ACCOUNT_KEY to use ${name}.`,
    );
  }
  return adminDb.collection(name);
}

// ─── Articles ───────────────────────────────────────────────────────

export async function getPublishedArticles(limit?: number): Promise<Article[]> {
  if (!adminDb) return [];
  let query = getCollection("articles")
    .where("status", "==", "published")
    .orderBy("publishedAt", "desc");

  if (limit) query = query.limit(limit);

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Article);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!adminDb) return null;
  const doc = await getCollection("articles").doc(slug).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Article;
}

export async function getAllPublishedSlugs(): Promise<string[]> {
  if (!adminDb) return [];
  const snapshot = await getCollection("articles")
    .where("status", "==", "published")
    .select()
    .get();
  return snapshot.docs.map((doc) => doc.id);
}

// ─── Events ─────────────────────────────────────────────────────────

export async function getPublicEvents(limit?: number): Promise<Event[]> {
  if (!adminDb) return [];
  let query = getCollection("events")
    .where("isPublic", "==", true)
    .orderBy("eventDate", "desc");

  if (limit) query = query.limit(limit);

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Event);
}

export async function getUpcomingEvents(limit?: number): Promise<Event[]> {
  if (!adminDb) return [];
  const now = new Date();
  let query = getCollection("events")
    .where("isPublic", "==", true)
    .where("eventDate", ">=", now)
    .orderBy("eventDate", "asc");

  if (limit) query = query.limit(limit);

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Event);
}

export async function getPastEvents(limit?: number): Promise<Event[]> {
  if (!adminDb) return [];
  const now = new Date();
  let query = getCollection("events")
    .where("isPublic", "==", true)
    .where("eventDate", "<", now)
    .orderBy("eventDate", "desc");

  if (limit) query = query.limit(limit);

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Event);
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  if (!adminDb) return null;
  const doc = await getCollection("events").doc(slug).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Event;
}

export async function getAllPublicEventSlugs(): Promise<string[]> {
  if (!adminDb) return [];
  const snapshot = await getCollection("events")
    .where("isPublic", "==", true)
    .select()
    .get();
  return snapshot.docs.map((doc) => doc.id);
}

// ─── Members ────────────────────────────────────────────────────────

export async function getPublicMembers(): Promise<Member[]> {
  if (!adminDb) return [];
  const snapshot = await getCollection("members")
    .where("isPublic", "==", true)
    .orderBy("sortOrder", "asc")
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Member);
}

// ─── Sponsors ───────────────────────────────────────────────────────

export async function getActiveSponsors(): Promise<Sponsor[]> {
  if (!adminDb) return [];
  const snapshot = await getCollection("sponsors")
    .where("isActive", "==", true)
    .orderBy("sortOrder", "asc")
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Sponsor);
}

// ─── Site Settings ──────────────────────────────────────────────────

export async function getSiteSettings(): Promise<SiteSettings | null> {
  if (!adminDb) return null;
  const doc = await getCollection("settings").doc("site").get();
  if (!doc.exists) return null;
  return doc.data() as SiteSettings;
}
