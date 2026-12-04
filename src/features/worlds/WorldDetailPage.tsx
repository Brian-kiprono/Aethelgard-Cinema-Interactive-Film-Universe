import { useState } from 'react';
import { ArrowLeft, Bookmark, CheckCircle2, Film, Layers, Play } from 'lucide-react';
import { useUniverseStore } from '@/src/stores/useUniverseStore';

interface WorldDetailPageProps {
  onToggleFavorite: (worldId: string) => void;
}

export function WorldDetailPage({ onToggleFavorite }: WorldDetailPageProps) {
  const selectedWorldId = useUniverseStore((s) => s.selectedWorldId);
  const worlds = useUniverseStore((s) => s.worlds);
  const setRoute = useUniverseStore((s) => s.setRoute);
  const enterWorld = useUniverseStore((s) => s.enterWorld);
  const setStoryboardFallbackMode = useUniverseStore((s) => s.setStoryboardFallbackMode);
  const favorites = useUniverseStore((s) => s.favorites);
  const progress = useUniverseStore((s) => s.progressByWorld[selectedWorldId]);

  const [previewOpen, setPreviewOpen] = useState(false);

  const world = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  if (!world) return null;

  const isFav = favorites.includes(world.id);
  const completedIds = new Set(progress?.completedEventIds || []);

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8 space-y-10">
      <div>
        <button
          type="button"
          onClick={() => setRoute('discover')}
          className="inline-flex items-center gap-2 text-sm text-[#A1A7B3] hover:text-[#F2EFE9] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discovery</span>
        </button>
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-white/10 bg-[#111318] min-h-[280px]">
          <img
            src={world.coverImage}
            alt={`${world.title} cover frame`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D49B4B]">
              <span>{world.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{world.durationMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span>{world.difficulty}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-balance leading-[1.08]">
              {world.title}
            </h1>
            <p className="text-sm text-[#D8D4CC] leading-relaxed">{world.description}</p>
            <p className="text-xs text-[#A1A7B3] leading-relaxed border-t border-white/10 pt-3">
              Atmosphere: {world.atmosphere}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStoryboardFallbackMode(false);
                  enterWorld(world.id, false);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Enter World</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/15 text-sm font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Film className="w-4 h-4" />
                <span>{previewOpen ? 'Hide Preview' : 'Preview Opening'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(world.id)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/15 text-sm font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bookmark className={`w-4 h-4 ${isFav ? 'fill-[#D49B4B] text-[#D49B4B]' : ''}`} />
                <span>{isFav ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setStoryboardFallbackMode(true);
                enterWorld(world.id, true);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#A1A7B3] hover:text-[#F2EFE9] underline underline-offset-4 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Open Accessible 2D Storyboard Edition</span>
            </button>
          </div>
        </div>
      </section>

      {previewOpen && (
        <section className="bg-[#111318] border border-[#D49B4B]/40 rounded-xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D49B4B]">
            Opening Sequence Preview · {world.introShot.label}
          </p>
          <p className="text-base text-[#F2EFE9] leading-relaxed italic">
            “{world.introNarration}”
          </p>
          <p className="text-xs text-[#A1A7B3]">{world.directorNote}</p>
        </section>
      )}

      {/* Chapters & Progress */}
      <section className="border-t border-white/10 pt-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-semibold">Narrative Chapters</h2>
          <span className="font-mono-tabular text-xs text-[#D49B4B]">
            {progress ? `${progress.explorationPercent}% Completed` : 'Unexplored'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {world.chapters.map((ch) => {
            const node = world.storyNodes.find((n) => n.chapterNumber === ch.number);
            const done = node ? completedIds.has(node.id) : false;
            return (
              <div
                key={ch.number}
                className="bg-[#111318] border border-white/10 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#D49B4B] font-medium">Chapter 0{ch.number}</span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[#78A87A]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  )}
                </div>
                <h3 className="font-display text-2xl font-semibold">{ch.title}</h3>
                <p className="text-xs text-[#A1A7B3] leading-relaxed">{ch.synopsis}</p>
                <p className="text-xs text-[#D8D4CC] pt-1">Objective: {ch.objective}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
