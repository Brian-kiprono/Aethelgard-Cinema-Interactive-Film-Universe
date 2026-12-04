import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '@/src/backend/firebase/client';
import type { AuthSession, UserPreferences, WorldAsset, WorldProgress } from '@/src/types/user';
import type { WorldDefinition } from '@/src/types/world';

const clampStr = (val: string, max: number) => val.trim().slice(0, max);

export async function syncUserProfile(
  session: AuthSession,
  prefs: UserPreferences,
): Promise<void> {
  if (!db || !isFirebaseConfigured || !session.uid || !session.emailVerified) return;
  const userPath = `users/${session.uid}`;
  const ref = doc(db, 'users', session.uid);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: session.uid,
        displayName: clampStr(session.displayName, 100) || 'Explorer',
        ...(session.email ? { email: clampStr(session.email, 254) } : {}),
        ...(session.photoURL ? { photoURL: clampStr(session.photoURL, 1024) } : {}),
        role: session.isAdmin ? 'admin' : 'explorer',
        accountStatus: 'active',
        qualityTier: prefs.qualityTier,
        masterVolume: prefs.masterVolume,
        sfxVolume: prefs.sfxVolume,
        musicVolume: prefs.musicVolume,
        muted: prefs.muted,
        reducedMotion: prefs.reducedMotion,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: clampStr(session.displayName, 100) || 'Explorer',
        ...(session.photoURL ? { photoURL: clampStr(session.photoURL, 1024) } : {}),
        qualityTier: prefs.qualityTier,
        masterVolume: prefs.masterVolume,
        sfxVolume: prefs.sfxVolume,
        musicVolume: prefs.musicVolume,
        muted: prefs.muted,
        reducedMotion: prefs.reducedMotion,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateRemotePreferences(
  uid: string,
  prefs: UserPreferences,
): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      qualityTier: prefs.qualityTier,
      masterVolume: Math.max(0, Math.min(1, prefs.masterVolume)),
      sfxVolume: Math.max(0, Math.min(1, prefs.sfxVolume)),
      musicVolume: Math.max(0, Math.min(1, prefs.musicVolume)),
      muted: Boolean(prefs.muted),
      reducedMotion: Boolean(prefs.reducedMotion),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function loadUserProgressMap(uid: string): Promise<Record<string, WorldProgress>> {
  if (!db || !isFirebaseConfigured) return {};
  const path = 'progress';
  try {
    const q = query(collection(db, 'progress'), where('userId', '==', uid));
    const snap = await getDocs(q);
    const map: Record<string, WorldProgress> = {};
    snap.forEach((d) => {
      const data = d.data();
      map[String(data.worldId)] = {
        id: d.id,
        userId: String(data.userId),
        worldId: String(data.worldId),
        currentChapter: Number(data.currentChapter || 1),
        completedEventIds: Array.isArray(data.completedEventIds) ? data.completedEventIds : [],
        discoveredClueIds: Array.isArray(data.discoveredClueIds) ? data.discoveredClueIds : [],
        unlockedZoneIds: Array.isArray(data.unlockedZoneIds) ? data.unlockedZoneIds : [],
        explorationPercent: Number(data.explorationPercent || 0),
        lastVisitedAt: data.lastVisitedAt?.toDate ? data.lastVisitedAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function persistWorldProgress(uid: string, progress: WorldProgress): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const docId = `${uid}_${progress.worldId}`;
  const path = `progress/${docId}`;
  const ref = doc(db, 'progress', docId);
  try {
    const snap = await getDoc(ref);
    const payload = {
      currentChapter: Math.max(1, Math.min(30, progress.currentChapter)),
      completedEventIds: progress.completedEventIds.slice(0, 50),
      discoveredClueIds: progress.discoveredClueIds.slice(0, 50),
      unlockedZoneIds: progress.unlockedZoneIds.slice(0, 20),
      explorationPercent: Math.max(0, Math.min(100, progress.explorationPercent)),
      lastVisitedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (!snap.exists()) {
      await setDoc(ref, {
        id: docId,
        userId: uid,
        worldId: progress.worldId,
        ...payload,
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserFavorites(uid: string): Promise<string[]> {
  if (!db || !isFirebaseConfigured) return [];
  const path = 'favorites';
  try {
    const q = query(collection(db, 'favorites'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().worldId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function persistFavoriteToggle(
  uid: string,
  worldId: string,
  shouldFavorite: boolean,
): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const docId = `${uid}_${worldId}`;
  const path = `favorites/${docId}`;
  const ref = doc(db, 'favorites', docId);
  try {
    if (shouldFavorite) {
      await setDoc(ref, {
        id: docId,
        userId: uid,
        worldId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublishedWorldOverrides(): Promise<Partial<WorldDefinition>[]> {
  if (!db || !isFirebaseConfigured) return [];
  try {
    const q = query(collection(db, 'worlds'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title),
        subtitle: data.subtitle ? String(data.subtitle) : undefined,
        genre: String(data.genre),
        atmosphere: data.atmosphere ? String(data.atmosphere) : undefined,
        durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : undefined,
        difficulty: data.difficulty,
        description: String(data.description),
        coverImage: data.coverImage ? String(data.coverImage) : undefined,
        published: Boolean(data.published),
        featured: Boolean(data.featured),
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : undefined,
      };
    });
  } catch {
    return [];
  }
}

export async function adminUpsertWorldRecord(world: WorldDefinition): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const path = `worlds/${world.id}`;
  const ref = doc(db, 'worlds', world.id);
  try {
    const snap = await getDoc(ref);
    const sharedFields = {
      title: clampStr(world.title, 140),
      subtitle: clampStr(world.subtitle, 200),
      genre: clampStr(world.genre, 80),
      atmosphere: clampStr(world.atmosphere, 120),
      durationMinutes: Math.max(1, Math.min(300, world.durationMinutes)),
      difficulty: world.difficulty,
      description: clampStr(world.description, 2000),
      coverImage: clampStr(world.coverImage, 1024),
      published: Boolean(world.published),
      featured: Boolean(world.featured),
      chapterCount: Math.max(1, Math.min(30, world.chapters.length)),
      sortOrder: Math.max(0, Math.min(1000, world.sortOrder)),
      updatedAt: serverTimestamp(),
    };
    if (!snap.exists()) {
      await setDoc(ref, {
        id: world.id,
        ...sharedFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, sharedFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteWorldRecord(worldId: string): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const path = `worlds/${worldId}`;
  try {
    await deleteDoc(doc(db, 'worlds', worldId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchWorldAssets(): Promise<WorldAsset[]> {
  if (!db || !isFirebaseConfigured) return [];
  const path = 'assets';
  try {
    const snap = await getDocs(collection(db, 'assets'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        worldId: String(data.worldId),
        title: String(data.title),
        assetType: data.assetType,
        storageLocation: String(data.storageLocation),
        optimizationPreset: data.optimizationPreset ? String(data.optimizationPreset) : undefined,
        sizeKb: typeof data.sizeKb === 'number' ? data.sizeKb : undefined,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminRegisterAsset(asset: WorldAsset): Promise<void> {
  if (!db || !isFirebaseConfigured) return;
  const path = `assets/${asset.id}`;
  try {
    await setDoc(doc(db, 'assets', asset.id), {
      id: asset.id,
      worldId: asset.worldId,
      title: clampStr(asset.title, 160),
      assetType: asset.assetType,
      storageLocation: clampStr(asset.storageLocation, 512),
      optimizationPreset: clampStr(asset.optimizationPreset || 'Draco + KTX2', 120),
      sizeKb: Math.max(0, Math.min(1048576, asset.sizeKb || 0)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
