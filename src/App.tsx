import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { subscribeToAuthSession } from '@/src/backend/services/authService';
import {
  fetchPublishedWorldOverrides,
  loadUserFavorites,
  loadUserProgressMap,
  persistFavoriteToggle,
  persistWorldProgress,
  syncUserProfile,
  updateRemotePreferences,
} from '@/src/backend/services/databaseService';
import { ErrorBoundary } from '@/src/components/feedback/ErrorBoundary';
import { Footer } from '@/src/components/layout/Footer';
import { TopNav } from '@/src/components/layout/TopNav';
import { worldRegistry } from '@/src/data/worldsRegistry';
import { AdminStudioPage } from '@/src/features/administration/AdminStudioPage';
import { AuthModal } from '@/src/features/authentication/AuthModal';
import { DiscoveryPage } from '@/src/features/discovery/DiscoveryPage';
import { WorldCanvasViewport } from '@/src/features/exploration/WorldCanvasViewport';
import { AccountPage } from '@/src/features/profiles/AccountPage';
import { WorldDetailPage } from '@/src/features/worlds/WorldDetailPage';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { UserPreferences, WorldProgress } from '@/src/types/user';

function AppShell() {
  const route = useUniverseStore((s) => s.route);
  const selectedWorldId = useUniverseStore((s) => s.selectedWorldId);
  const worlds = useUniverseStore((s) => s.worlds);
  const authSession = useUniverseStore((s) => s.authSession);
  const favorites = useUniverseStore((s) => s.favorites);
  const progressByWorld = useUniverseStore((s) => s.progressByWorld);
  const preferences = useUniverseStore((s) => s.preferences);
  const statusBanner = useUniverseStore((s) => s.statusBanner);

  const selectWorld = useUniverseStore((s) => s.selectWorld);
  const toggleFavorite = useUniverseStore((s) => s.toggleFavorite);
  const setAuthSession = useUniverseStore((s) => s.setAuthSession);
  const setFavorites = useUniverseStore((s) => s.setFavorites);
  const setProgressMap = useUniverseStore((s) => s.setProgressMap);
  const setWorlds = useUniverseStore((s) => s.setWorlds);
  const setStatusBanner = useUniverseStore((s) => s.setStatusBanner);

  const selectedWorld = worlds.find((w) => w.id === selectedWorldId) ?? worlds[0];

  const remoteHydratingRef = useRef(false);
  const prevFavsRef = useRef<string[]>(favorites);
  const prevProgressRef = useRef<Record<string, WorldProgress>>(progressByWorld);
  const prevPrefsRef = useRef<UserPreferences>(preferences);

  // Hydrate initial ?world=<id> deep-link and public Firestore world overrides
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const requestedWorldId = params.get('world');
      if (requestedWorldId && worldRegistry.getById(requestedWorldId)) {
        selectWorld(requestedWorldId, 'world-detail');
      }
    }

    fetchPublishedWorldOverrides()
      .then((overrides) => {
        if (overrides.length === 0) return;
        for (const patch of overrides) {
          if (!patch.id) continue;
          const existing = worldRegistry.getById(patch.id);
          if (existing) {
            worldRegistry.registerWorld({ ...existing, ...patch });
          }
        }
        setWorlds(worldRegistry.getAll(true));
      })
      .catch(() => {
        // Built-in world registry remains active offline
      });
  }, [selectWorld, setWorlds]);

  // Subscribe to Firebase Authentication and hydrate verified user records
  useEffect(() => {
    const unsubscribe = subscribeToAuthSession((session) => {
      setAuthSession(session, true);
      if (session.mode !== 'firebase' || !session.uid || !session.emailVerified) {
        return;
      }

      remoteHydratingRef.current = true;
      const uid = session.uid;
      const currentPrefs = useUniverseStore.getState().preferences;

      Promise.all([
        syncUserProfile(session, currentPrefs),
        loadUserProgressMap(uid),
        loadUserFavorites(uid),
      ])
        .then(([, remoteProgress, remoteFavs]) => {
          const localProgress = useUniverseStore.getState().progressByWorld;
          const mergedProgress: Record<string, WorldProgress> = { ...localProgress };

          for (const [worldId, remote] of Object.entries(remoteProgress)) {
            const local = mergedProgress[worldId];
            if (!local || remote.explorationPercent >= local.explorationPercent) {
              mergedProgress[worldId] = remote;
            }
          }

          const localFavs = useUniverseStore.getState().favorites;
          const mergedFavs = Array.from(new Set([...remoteFavs, ...localFavs]));

          prevProgressRef.current = mergedProgress;
          prevFavsRef.current = mergedFavs;
          setProgressMap(mergedProgress);
          setFavorites(mergedFavs);
        })
        .catch(() => {
          // Local persistence continues seamlessly when offline
        })
        .finally(() => {
          remoteHydratingRef.current = false;
        });
    });

    return () => unsubscribe();
  }, [setAuthSession, setFavorites, setProgressMap]);

  // Persist preference updates for authenticated users
  useEffect(() => {
    if (
      remoteHydratingRef.current ||
      authSession.mode !== 'firebase' ||
      !authSession.uid ||
      !authSession.emailVerified
    ) {
      prevPrefsRef.current = preferences;
      return;
    }

    if (prevPrefsRef.current !== preferences) {
      prevPrefsRef.current = preferences;
      updateRemotePreferences(authSession.uid, preferences).catch(() => {
        // Local preferences remain saved
      });
    }
  }, [preferences, authSession]);

  // Persist world progression updates for authenticated users
  useEffect(() => {
    if (
      remoteHydratingRef.current ||
      authSession.mode !== 'firebase' ||
      !authSession.uid ||
      !authSession.emailVerified
    ) {
      prevProgressRef.current = progressByWorld;
      return;
    }

    const uid = authSession.uid;
    const prevMap = prevProgressRef.current;
    for (const [worldId, entry] of Object.entries(progressByWorld)) {
      const prev = prevMap[worldId];
      if (!prev || prev.updatedAt !== entry.updatedAt) {
        persistWorldProgress(uid, entry).catch(() => {
          // Local progression remains saved
        });
      }
    }
    prevProgressRef.current = progressByWorld;
  }, [progressByWorld, authSession]);

  // Persist favorite toggles for authenticated users
  useEffect(() => {
    if (
      remoteHydratingRef.current ||
      authSession.mode !== 'firebase' ||
      !authSession.uid ||
      !authSession.emailVerified
    ) {
      prevFavsRef.current = favorites;
      return;
    }

    const uid = authSession.uid;
    const prevSet = new Set(prevFavsRef.current);
    const nextSet = new Set(favorites);

    for (const worldId of nextSet) {
      if (!prevSet.has(worldId)) {
        persistFavoriteToggle(uid, worldId, true).catch(() => {});
      }
    }
    for (const worldId of prevSet) {
      if (!nextSet.has(worldId)) {
        persistFavoriteToggle(uid, worldId, false).catch(() => {});
      }
    }
    prevFavsRef.current = favorites;
  }, [favorites, authSession]);

  // Dynamic document title and URL query sync
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    if (route === 'explore' && selectedWorld) {
      document.title = `Exploring ${selectedWorld.title} — Aethelgard Cinema`;
    } else if (route === 'world-detail' && selectedWorld) {
      document.title = `${selectedWorld.title} — Aethelgard Cinema`;
    } else if (route === 'account') {
      document.title = 'Explorer Archive — Aethelgard Cinema';
    } else if (route === 'studio') {
      document.title = 'Worldbuilder Studio — Aethelgard Cinema';
    } else {
      document.title = 'Aethelgard Cinema — Interactive Film Universe';
    }

    const url = new URL(window.location.href);
    if ((route === 'world-detail' || route === 'explore') && selectedWorld) {
      url.searchParams.set('world', selectedWorld.id);
    } else {
      url.searchParams.delete('world');
    }
    window.history.replaceState({}, '', url.toString());
  }, [route, selectedWorld]);

  // Auto-dismiss transient status banners
  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => setStatusBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [statusBanner, setStatusBanner]);

  if (route === 'explore' && selectedWorld) {
    return (
      <>
        <WorldCanvasViewport world={selectedWorld} />
        <AuthModal />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090A0D] text-[#F2EFE9]">
      <TopNav />

      {route === 'discover' && <DiscoveryPage onToggleFavorite={toggleFavorite} />}
      {route === 'world-detail' && selectedWorld && (
        <WorldDetailPage onToggleFavorite={toggleFavorite} />
      )}
      {route === 'account' && <AccountPage />}
      {route === 'studio' && <AdminStudioPage />}

      <Footer />
      <AuthModal />

      {statusBanner && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm shadow-2xl flex items-start gap-3 ${
            statusBanner.type === 'error'
              ? 'bg-[#211214] border-[#C94C4C]/50 text-[#F8D4D4]'
              : statusBanner.type === 'success'
                ? 'bg-[#121D18] border-[#4E9F76]/50 text-[#D4EFE0]'
                : 'bg-[#171A21] border-white/15 text-[#F2EFE9]'
          }`}
        >
          <span className="flex-1">{statusBanner.message}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            aria-label="Dismiss notification"
            className="text-current/70 hover:text-current cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
