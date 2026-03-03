// ─── Enums / Union Types ────────────────────────────────────────────

export type ArticleStatus = "draft" | "published";
export type MemberType = "executive" | "active" | "obog";
export type SponsorTier = "platinum" | "gold" | "silver" | "bronze" | "partner";
export type UserRole = "admin" | "editor";
export type BuildStatus = "idle" | "building" | "deployed" | "failed";

// ─── Firestore Documents ────────────────────────────────────────────
// Note: Firestore Timestamp → Date conversion happens at the data layer.
// All interfaces use Date for portability across server (Admin SDK) and client.

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string;
  status: ArticleStatus;
  tags: string[];
  authorId: string;
  authorName: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  coverImage: string;
  eventDate: Date;
  eventEndDate: Date | null;
  location: string;
  locationUrl: string;
  isPublic: boolean;
  status: ArticleStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Member {
  id: string;
  name: string;
  nameEn: string;
  memberType: MemberType;
  role: string;
  department: string;
  generation: number;
  bio: string;
  photoUrl: string;
  socialLinks: {
    twitter?: string;
    github?: string;
    website?: string;
  };
  sortOrder: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  logoUrl: string;
  websiteUrl: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
  startDate: Date;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoUrl: string;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  socialLinks: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    note?: string;
  };
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  updatedAt: Date;
}

// ─── Dashboard Types ────────────────────────────────────────────────

export interface DashboardStats {
  articleCount: number;
  eventCount: number;
  memberCount: number;
  sponsorCount: number;
}

export interface RecentUpdate {
  id: string;
  type: "article" | "event" | "member" | "sponsor";
  title: string;
  action: "created" | "updated" | "published";
  timestamp: Date;
  userName: string;
}
