import { create } from 'zustand';
import { worldRegistry } from '@/src/data/worldsRegistry';
import type { WorldDefinition, QualityTier, CameraMode, CinematicShot, StoryNode } from '@/src/types/world';
import type { AuthSession, UserPreferences, WorldProgress } from '@/src/types/user';

export type AppRoute = 'discover' | 'world-detail' | 'explore' | 'account' | 'studio';

export interface ActiveNarrativePlayback {
  node: StoryNode;
  shot: CinematicShot;
  startedAt: number;
}

interface LocalPersistenceState {
  favorites: string[];
  progressByWorld: Record<string, WorldProgress>;
  preferences: UserPreferences;
}

const LOCAL_PREFS_KEY = 'aethelgard_preferences_v1';
const LOCAL_PROGRESS_KEY = 'aethelgard_progress_v1';
const LOCAL_FAVORITES_KEY = 'aethelgard_favorites_v1';

function detectDefaultQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'BALANCED';
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 4;
  if ((mem && mem <= 4) || cores <= 2) return 'LOW';
  if ((mem && mem >= 8) && cores >= 6) return 'HIGH';
  return 'BALANCED';
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readLocalState(): LocalPersistenceState {
  const fallbackPrefs: UserPreferences = {
    qualityTier: detectDefaultQualityTier(),
    masterVolume: 0.75,
    sfxVolume: 0.8,
    musicVolume: 0.65,
    muted: false,
    reducedMotion: detectReducedMotion(),
  };

  if (typeof window === 'undefined') {
    return { favorites: [], progressByWorld: {}, preferences: fallbackPrefs };
  }

  try {
    const rawPrefs = window.localStorage.getItem(LOCAL_PREFS_KEY);
    const rawProgress = window.localStorage.getItem(LOCAL_PROGRESS_KEY);
    const rawFavs = window.localStorage.getItem(LOCAL_FAVORITES_KEY);

    return {
      preferences: rawPrefs ? { ...fallbackPrefs, ...JSON.parse(rawPrefs) } : fallbackPrefs,
      progressByWorld: rawProgress ? JSON.parse(rawProgress) : {},
      favorites: rawFavs ? JSON.parse(rawFavs) : [],
    };
  } catch {
    return { favorites: [], progressByWorld: {}, preferences: fallbackPrefs };
  }
}

function writeLocalPrefs(prefs: UserPreferences) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function writeLocalProgress(map: Record<string, WorldProgress>) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function writeLocalFavorites(favs: string[]) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(favs));
    }
  } catch {
    // Ignore storage quota errors
  }
}

const initialLocal = readLocalState();

export interface UniverseStoreState {
  route: AppRoute;
  selectedWorldId: string;
  worlds: WorldDefinition[];
  searchQuery: string;
  genreFilter: string;

  // Exploration & cinema state
  introActive: boolean;
  cameraMode: CameraMode;
  hudCollapsed: boolean;
  pauseMenuOpen: boolean;
  storyJournalOpen: boolean;
  storyboardFallbackMode: boolean;
  nearbyNodeId: string | null;
  activePlayback: ActiveNarrativePlayback | null;
  playerResetCounter: number;
  teleportTarget: [number, number, number] | null;

  // User, auth, progression, preferences
  authSession: AuthSession;
  authReady: boolean;
  authModalOpen: boolean;
  favorites: string[];
  progressByWorld: Record<string, WorldProgress>;
  preferences: UserPreferences;
  statusBanner: { type: 'info' | 'success' | 'error'; message: string } | null;

  // Actions
  setRoute: (route: AppRoute) => void;
  selectWorld: (worldId: string, targetRoute?: AppRoute) => void;
  enterWorld: (worldId: string, skipIntro?: boolean) => void;
  exitExploration: () => void;
  setSearchQuery: (q: string) => void;
  setGenreFilter: (genre: string) => void;
  setIntroActive: (active: boolean) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleHudCollapsed: () => void;
  setPauseMenuOpen: (open: boolean) => void;
  setStoryJournalOpen: (open: boolean) => void;
  setStoryboardFallbackMode: (enabled: boolean) => void;
  setNearbyNodeId: (nodeId: string | null) => void;
  triggerStoryNode: (node: StoryNode) => void;
  replayStoryNode: (node: StoryNode) => void;
  stopNarrativePlayback: () => void;
  requestPlayerReset: () => void;
  teleportToPosition: (pos: [number, number, number]) => void;
  clearTeleportTarget: () => void;

  // Persistence & Auth actions
  setAuthSession: (session: AuthSession, ready?: boolean) => void;
  setAuthModalOpen: (open: boolean) => void;
  setFavorites: (favorites: string[]) => void;
  toggleFavorite: (worldId: string) => void;
  setProgressMap: (map: Record<string, WorldProgress>) => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  setWorlds: (worlds: WorldDefinition[]) => void;
  upsertWorld: (world: WorldDefinition) => void;
  deleteWorldLocal: (worldId: string) => void;
  setStatusBanner: (banner: { type: 'info' | 'success' | 'error'; message: string } | null) => void;
}

export const useUniverseStore = create<UniverseStoreState>((set, get) => ({
  route: 'discover',
  selectedWorldId: 'lost-civilization',
  worlds: worldRegistry.getAll(true),
  searchQuery: '',
  genreFilter: 'All',

  introActive: false,
  cameraMode: 'third-person',
  hudCollapsed: false,
  pauseMenuOpen: false,
  storyJournalOpen: false,
  storyboardFallbackMode: false,
  nearbyNodeId: null,
  activePlayback: null,
  playerResetCounter: 0,
  teleportTarget: null,

  authSession: {
    mode: 'guest',
    uid: null,
    displayName: 'Guest Explorer',
    email: null,
    emailVerified: false,
    photoURL: null,
    role: 'explorer',
    isAdmin: false,
  },
  authReady: false,
  authModalOpen: false,
  favorites: initialLocal.favorites,
  progressByWorld: initialLocal.progressByWorld,
  preferences: initialLocal.preferences,
  statusBanner: null,

  setRoute: (route) => set({ route, pauseMenuOpen: false }),

  selectWorld: (worldId, targetRoute = 'world-detail') =>
    set({ selectedWorldId: worldId, route: targetRoute, pauseMenuOpen: false }),

  enterWorld: (worldId, skipIntro = false) =>
    set({
      selectedWorldId: worldId,
      route: 'explore',
      introActive: !skipIntro && !get().preferences.reducedMotion,
      activePlayback: null,
      pauseMenuOpen: false,
      storyJournalOpen: false,
      nearbyNodeId: null,
    }),

  exitExploration: () =>
    set({
      route: 'world-detail',
      introActive: false,
      activePlayback: null,
      pauseMenuOpen: false,
      storyJournalOpen: false,
    }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setGenreFilter: (genreFilter) => set({ genreFilter }),
  setIntroActive: (introActive) => set({ introActive }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleHudCollapsed: () => set((s) => ({ hudCollapsed: !s.hudCollapsed })),
  setPauseMenuOpen: (pauseMenuOpen) => set({ pauseMenuOpen }),
  setStoryJournalOpen: (storyJournalOpen) => set({ storyJournalOpen }),
  setStoryboardFallbackMode: (storyboardFallbackMode) => set({ storyboardFallbackMode }),
  setNearbyNodeId: (nearbyNodeId) => set({ nearbyNodeId }),

  triggerStoryNode: (node) => {
    const state = get();
    const world = state.worlds.find((w) => w.id === state.selectedWorldId);
    if (!world) return;

    const uid = state.authSession.uid || 'guest';
    const progressId = `${uid}_${world.id}`;
    const existing = state.progressByWorld[world.id];
    const completedSet = new Set(existing?.completedEventIds || []);
    const clueSet = new Set(existing?.discoveredClueIds || []);
    const zoneSet = new Set(existing?.unlockedZoneIds || []);

    completedSet.add(node.id);
    clueSet.add(node.clueTitle);
    if (node.unlocksZoneId) {
      zoneSet.add(node.unlocksZoneId);
    }

    const totalNodes = Math.max(1, world.storyNodes.length);
    const explorationPercent = Math.min(100, Math.round((completedSet.size / totalNodes) * 100));
    const nextChapter = Math.min(
      world.chapters.length,
      Math.max(existing?.currentChapter || 1, node.chapterNumber + (completedSet.size < totalNodes ? 1 : 0)),
    );
    const now = new Date().toISOString();

    const updatedProgress: WorldProgress = {
      id: progressId,
      userId: uid,
      worldId: world.id,
      currentChapter: nextChapter,
      completedEventIds: Array.from(completedSet),
      discoveredClueIds: Array.from(clueSet),
      unlockedZoneIds: Array.from(zoneSet),
      explorationPercent,
      lastVisitedAt: now,
      updatedAt: now,
    };

    const nextMap = { ...state.progressByWorld, [world.id]: updatedProgress };
    writeLocalProgress(nextMap);

    set({
      progressByWorld: nextMap,
      activePlayback: {
        node,
        shot: node.cinematicShot,
        startedAt: Date.now(),
      },
    });
  },

  replayStoryNode: (node) =>
    set({
      activePlayback: {
        node,
        shot: node.cinematicShot,
        startedAt: Date.now(),
      },
      storyJournalOpen: false,
    }),

  stopNarrativePlayback: () => set({ activePlayback: null }),
  requestPlayerReset: () => set((s) => ({ playerResetCounter: s.playerResetCounter + 1 })),
  teleportToPosition: (teleportTarget) => set({ teleportTarget }),
  clearTeleportTarget: () => set({ teleportTarget: null }),

  setAuthSession: (authSession, ready = true) => set({ authSession, authReady: ready }),
  setAuthModalOpen: (authModalOpen) => set({ authModalOpen }),
  setFavorites: (favorites) => {
    writeLocalFavorites(favorites);
    set({ favorites });
  },
  toggleFavorite: (worldId) => {
    const current = get().favorites;
    const next = current.includes(worldId)
      ? current.filter((id) => id !== worldId)
      : [...current, worldId];
    writeLocalFavorites(next);
    set({ favorites: next });
  },
  setProgressMap: (progressByWorld) => {
    writeLocalProgress(progressByWorld);
    set({ progressByWorld });
  },
  updatePreferences: (partial) => {
    const next = { ...get().preferences, ...partial };
    writeLocalPrefs(next);
    set({ preferences: next });
  },
  setWorlds: (worlds) => set({ worlds }),
  upsertWorld: (world) => {
    worldRegistry.registerWorld(world);
    set({ worlds: worldRegistry.getAll(true) });
  },
  deleteWorldLocal: (worldId) => {
    worldRegistry.removeWorld(worldId);
    set({ worlds: worldRegistry.getAll(true) });
  },
  setStatusBanner: (statusBanner) => set({ statusBanner }),
}));
