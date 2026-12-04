import { z } from 'zod';

export const QualityTierSchema = z.enum(['HIGH', 'BALANCED', 'LOW']);
export type QualityTier = z.infer<typeof QualityTierSchema>;

export const CameraModeSchema = z.enum(['third-person', 'first-person']);
export type CameraMode = z.infer<typeof CameraModeSchema>;

export const DifficultySchema = z.enum(['Story', 'Guided', 'Deep Exploration']);
export type WorldDifficulty = z.infer<typeof DifficultySchema>;

export const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);
export type Vec3 = z.infer<typeof Vec3Schema>;

export const CinematicShotSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  cameraPosition: Vec3Schema,
  lookAt: Vec3Schema,
  durationSec: z.number().min(0.5).max(30),
  fov: z.number().min(25).max(85).optional(),
  shakeIntensity: z.number().min(0).max(0.2).optional(),
});
export type CinematicShot = z.infer<typeof CinematicShotSchema>;

export const StoryNodeSchema = z.object({
  id: z.string().min(1).max(128),
  chapterNumber: z.number().int().min(1).max(30),
  title: z.string().min(1).max(140),
  locationName: z.string().min(1).max(120),
  promptLabel: z.string().min(1).max(80),
  position: Vec3Schema,
  interactionRadius: z.number().min(1.5).max(10),
  requiredZoneId: z.string().optional(),
  unlocksZoneId: z.string().optional(),
  clueTitle: z.string().min(1).max(140),
  clueSummary: z.string().min(1).max(600),
  recordingTitle: z.string().min(1).max(140),
  transcript: z.string().min(1).max(1500),
  speaker: z.string().min(1).max(100),
  audioMood: z.enum(['ancient-chime', 'rain-radio', 'forest-bell', 'orbital-pulse', 'manor-tick']),
  optional: z.boolean().default(false),
  cinematicShot: CinematicShotSchema,
});
export type StoryNode = z.infer<typeof StoryNodeSchema>;

export const ChapterSchema = z.object({
  number: z.number().int().min(1).max(30),
  title: z.string().min(1).max(140),
  synopsis: z.string().min(1).max(500),
  objective: z.string().min(1).max(240),
});
export type WorldChapter = z.infer<typeof ChapterSchema>;

export const WeatherEffectSchema = z.enum(['dust', 'rain', 'mist-leaves', 'exoplanet-dust', 'fog-embers']);
export type WeatherEffect = z.infer<typeof WeatherEffectSchema>;

export const WorldDefinitionSchema = z.object({
  id: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  title: z.string().min(1).max(140),
  subtitle: z.string().min(1).max(200),
  genre: z.string().min(1).max(80),
  atmosphere: z.string().min(1).max(120),
  durationMinutes: z.number().min(1).max(300),
  difficulty: DifficultySchema,
  description: z.string().min(1).max(2000),
  directorNote: z.string().min(1).max(1000),
  coverImage: z.string().min(1).max(1024),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  fogColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  skyTopColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  skyBottomColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  weather: WeatherEffectSchema,
  spawnPosition: Vec3Schema,
  spawnYaw: z.number(),
  introShot: CinematicShotSchema,
  introNarration: z.string().min(1).max(800),
  published: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0),
  chapters: z.array(ChapterSchema).min(1),
  storyNodes: z.array(StoryNodeSchema).min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WorldDefinition = z.infer<typeof WorldDefinitionSchema>;
