import { z } from 'zod';
import { QualityTierSchema, type QualityTier } from './world';

export const UserRoleSchema = z.enum(['explorer', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const AccountStatusSchema = z.enum(['active', 'suspended']);
export type AccountStatus = z.infer<typeof AccountStatusSchema>;

export const UserProfileSchema = z.object({
  uid: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  displayName: z.string().min(1).max(100),
  email: z.string().email().max(254).optional(),
  photoURL: z.string().max(1024).optional(),
  role: UserRoleSchema,
  accountStatus: AccountStatusSchema,
  qualityTier: QualityTierSchema,
  masterVolume: z.number().min(0).max(1).default(0.75),
  sfxVolume: z.number().min(0).max(1).default(0.8),
  musicVolume: z.number().min(0).max(1).default(0.65),
  muted: z.boolean().default(false),
  reducedMotion: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const WorldProgressSchema = z.object({
  id: z.string().min(3).max(256).regex(/^[a-zA-Z0-9_-]+$/),
  userId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  worldId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  currentChapter: z.number().int().min(1).max(30),
  completedEventIds: z.array(z.string().max(128)).max(50),
  discoveredClueIds: z.array(z.string().max(128)).max(50),
  unlockedZoneIds: z.array(z.string().max(128)).max(20),
  explorationPercent: z.number().min(0).max(100),
  lastVisitedAt: z.string(),
  updatedAt: z.string(),
});
export type WorldProgress = z.infer<typeof WorldProgressSchema>;

export const WorldFavoriteSchema = z.object({
  id: z.string().min(3).max(256).regex(/^[a-zA-Z0-9_-]+$/),
  userId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  worldId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  createdAt: z.string(),
});
export type WorldFavorite = z.infer<typeof WorldFavoriteSchema>;

export const WorldAssetSchema = z.object({
  id: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  worldId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  title: z.string().min(1).max(160),
  assetType: z.enum(['glb', 'texture', 'audio', 'cinematic']),
  storageLocation: z.string().min(1).max(512),
  optimizationPreset: z.string().max(120).optional(),
  sizeKb: z.number().min(0).max(1048576).optional(),
  createdAt: z.string(),
});
export type WorldAsset = z.infer<typeof WorldAssetSchema>;

export interface AudioSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
}

export interface UserPreferences extends AudioSettings {
  qualityTier: QualityTier;
  reducedMotion: boolean;
}

export interface AuthSession {
  mode: 'firebase' | 'guest';
  uid: string | null;
  displayName: string;
  email: string | null;
  emailVerified: boolean;
  photoURL: string | null;
  role: UserRole;
  isAdmin: boolean;
}
