import { useEffect, useState } from 'react';
import { Lock, Plus, Trash2, Upload } from 'lucide-react';
import {
  adminDeleteWorldRecord,
  adminUpsertWorldRecord,
  fetchWorldAssets,
} from '@/src/backend/services/databaseService';
import { uploadWorldAsset } from '@/src/backend/services/storageService';
import { HERO_BANNER_IMAGE } from '@/src/data/worldsRegistry';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldAsset } from '@/src/types/user';
import { WorldDefinitionSchema, type WorldDefinition } from '@/src/types/world';

export function AdminStudioPage() {
  const authSession = useUniverseStore((s) => s.authSession);
  const setAuthModalOpen = useUniverseStore((s) => s.setAuthModalOpen);
  const worlds = useUniverseStore((s) => s.worlds);
  const upsertWorld = useUniverseStore((s) => s.upsertWorld);
  const deleteWorldLocal = useUniverseStore((s) => s.deleteWorldLocal);

  const [assets, setAssets] = useState<WorldAsset[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Create World form state
  const [newId, setNewId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newGenre, setNewGenre] = useState('Mystery');
  const [newDesc, setNewDesc] = useState('');
  const [newMinutes, setNewMinutes] = useState(15);

  // Asset upload state
  const [assetWorldId, setAssetWorldId] = useState(worlds[0]?.id || 'lost-civilization');
  const [assetTitle, setAssetTitle] = useState('');
  const [assetType, setAssetType] = useState<WorldAsset['assetType']>('glb');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authSession.isAdmin) {
      fetchWorldAssets()
        .then(setAssets)
        .catch(() => {
          // Ignore if offline
        });
    }
  }, [authSession.isAdmin]);

  if (!authSession.isAdmin) {
    return (
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-16">
        <div className="bg-[#111318] border border-white/10 rounded-xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#D49B4B]">
            <Lock className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Protected Studio Console
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold">Administrator Access Required</h1>
          <p className="text-sm text-[#A1A7B3] leading-relaxed">
            Creating, publishing, or modifying worlds and uploading 3D assets requires a verified administrator account enforced by server-side Firestore and Storage security rules.
          </p>
          {authSession.mode === 'guest' && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] cursor-pointer"
            >
              Sign In as Administrator
            </button>
          )}
        </div>
      </main>
    );
  }

  const handleCreateWorld = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const slug = newId
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-');
    const now = new Date().toISOString();

    const candidate: WorldDefinition = {
      id: slug,
      title: newTitle.trim(),
      subtitle: 'Custom director-authored cinematic universe.',
      genre: newGenre.trim(),
      atmosphere: 'Atmospheric Dusk',
      durationMinutes: Number(newMinutes) || 15,
      difficulty: 'Guided',
      description: newDesc.trim(),
      directorNote: 'Authored in Aethelgard Studio Console.',
      coverImage: HERO_BANNER_IMAGE,
      accentColor: '#D49B4B',
      fogColor: '#1E222A',
      skyTopColor: '#182230',
      skyBottomColor: '#7A6855',
      weather: 'dust',
      spawnPosition: [0, 1.8, 26],
      spawnYaw: 0,
      introShot: {
        id: `${slug}-intro`,
        label: 'Establishing Shot',
        cameraPosition: [-12, 8, 30],
        lookAt: [0, 4, -8],
        durationSec: 4.0,
        fov: 46,
      },
      introNarration: `${newTitle.trim()}: An original interactive environment.`,
      published: true,
      featured: false,
      sortOrder: worlds.length + 1,
      createdAt: now,
      updatedAt: now,
      chapters: [
        {
          number: 1,
          title: 'Opening Threshold',
          synopsis: 'Begin exploring the newly published world.',
          objective: 'Inspect the primary beacon.',
        },
      ],
      storyNodes: [
        {
          id: `${slug}-node-1`,
          chapterNumber: 1,
          title: 'Primary Beacon',
          locationName: 'Central Causeway',
          promptLabel: 'Inspect Beacon',
          position: [0, 1.2, 12],
          interactionRadius: 4.2,
          clueTitle: 'Initial Record',
          clueSummary: 'First environmental marker recorded in this universe.',
          recordingTitle: 'Studio Log 01',
          speaker: 'Director Note',
          transcript: 'Welcome to the newly created cinematic universe.',
          audioMood: 'ancient-chime',
          optional: false,
          cinematicShot: {
            id: `${slug}-shot-1`,
            label: 'Establishing Reveal',
            cameraPosition: [6, 4, 18],
            lookAt: [0, 2, 0],
            durationSec: 4.0,
            fov: 44,
          },
        },
      ],
    };

    const parsed = WorldDefinitionSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message || 'Validation failed.');
      return;
    }

    try {
      await adminUpsertWorldRecord(parsed.data);
      upsertWorld(parsed.data);
      setStatusMessage(`Published world "${parsed.data.title}" to catalog and Firestore.`);
      setNewId('');
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save world.');
    }
  };

  const handleTogglePublish = async (world: WorldDefinition) => {
    const updated = { ...world, published: !world.published, updatedAt: new Date().toISOString() };
    try {
      await adminUpsertWorldRecord(updated);
      upsertWorld(updated);
      setStatusMessage(`${updated.title} is now ${updated.published ? 'Published' : 'Unpublished'}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteWorld = async (worldId: string) => {
    try {
      await adminDeleteWorldRecord(worldId);
      deleteWorldLocal(worldId);
      setStatusMessage(`Removed world "${worldId}".`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleUploadAsset = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const record = await uploadWorldAsset(
        assetWorldId,
        assetTitle || file.name,
        assetType,
        file,
      );
      setAssets((prev) => [record, ...prev]);
      setAssetTitle('');
      setStatusMessage(`Uploaded and registered "${record.title}".`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Asset upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 space-y-10">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs uppercase tracking-[0.18em] text-[#D49B4B]">Administration</p>
        <h1 className="font-display text-4xl font-semibold mt-1">Universe Studio Console</h1>
        <p className="text-sm text-[#A1A7B3] mt-1">
          Manage published worlds, story registry metadata, and optimized 3D asset storage.
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-lg bg-[#17261C] border border-[#78A87A]/40 text-sm text-[#C7E5C9]">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Existing Worlds Management */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Registered Worlds</h2>
          <div className="space-y-3">
            {worlds.map((w) => (
              <div
                key={w.id}
                className="bg-[#111318] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#A1A7B3]">
                    {w.genre} · {w.chapters.length} Chapters ·{' '}
                    <span className={w.published ? 'text-[#78A87A]' : 'text-[#D49B4B]'}>
                      {w.published ? 'Published' : 'Draft'}
                    </span>
                  </p>
                  <p className="font-display text-xl font-semibold text-[#F2EFE9]">{w.title}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(w)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-[#F2EFE9] hover:bg-white/5 cursor-pointer"
                  >
                    {w.published ? 'Unpublish' : 'Publish'}
                  </button>
                  {!['lost-civilization', 'last-city', 'forbidden-forest', 'beyond-earth', 'haunted-estate'].includes(w.id) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteWorld(w.id)}
                      aria-label={`Delete ${w.title}`}
                      className="p-2 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Create New World & Upload Optimized Assets */}
        <aside className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleCreateWorld}
            className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#D49B4B]" />
              <h2 className="font-display text-2xl font-semibold">Add New World</h2>
            </div>

            <label className="block text-xs text-[#A1A7B3]">
              World Slug ID
              <input
                required
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder="sunken-observatory"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
              />
            </label>

            <label className="block text-xs text-[#A1A7B3]">
              Title
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="The Glass Observatory"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-[#A1A7B3]">
                Genre
                <input
                  required
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
                />
              </label>
              <label className="block text-xs text-[#A1A7B3]">
                Duration (min)
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
                />
              </label>
            </div>

            <label className="block text-xs text-[#A1A7B3]">
              Synopsis
              <textarea
                required
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Describe the atmosphere and central mystery..."
                className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
              />
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] cursor-pointer"
            >
              Create &amp; Publish World
            </button>
          </form>

          <div className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#D49B4B]" />
              <h2 className="font-display text-2xl font-semibold">Asset Storage Registry</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-[#A1A7B3]">
                Target World
                <select
                  value={assetWorldId}
                  onChange={(e) => setAssetWorldId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
                >
                  {worlds.map((w) => (
                    <option key={w.id} value={w.id}>{w.title}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs text-[#A1A7B3]">
                Asset Type
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value as WorldAsset['assetType'])}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
                >
                  <option value="glb">GLB Model</option>
                  <option value="texture">KTX2 / Texture</option>
                  <option value="audio">Audio</option>
                  <option value="cinematic">Cinematic Still</option>
                </select>
              </label>
            </div>

            <label className="block text-xs text-[#A1A7B3]">
              Asset Label
              <input
                value={assetTitle}
                onChange={(e) => setAssetTitle(e.target.value)}
                placeholder="Temple Column LOD0"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-[#090A0D] border border-white/12 text-sm text-[#F2EFE9]"
              />
            </label>

            <label className="block text-xs text-[#F2EFE9] cursor-pointer">
              <span className="inline-block w-full text-center py-2.5 rounded-lg border border-dashed border-white/25 hover:border-[#D49B4B] transition-colors">
                {uploading ? 'Uploading...' : 'Select GLB / KTX2 / Audio / Image (< 25 MB)'}
              </span>
              <input
                type="file"
                accept=".glb,.ktx2,image/*,audio/*"
                onChange={handleUploadAsset}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {assets.length > 0 && (
              <div className="border-t border-white/10 pt-3 space-y-2 max-h-40 overflow-y-auto">
                {assets.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs text-[#A1A7B3]">
                    <span className="truncate text-[#F2EFE9]">{a.title}</span>
                    <span className="font-mono-tabular shrink-0">{a.assetType} · {a.sizeKb || 0} KB</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
