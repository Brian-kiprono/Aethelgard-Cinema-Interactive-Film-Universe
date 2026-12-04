import { useMemo } from 'react';
import { ArrowRight, Bookmark, Compass, Play, Search } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '@/src/data/worldsRegistry';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface DiscoveryPageProps {
  onToggleFavorite: (worldId: string) => void;
}

export function DiscoveryPage({ onToggleFavorite }: DiscoveryPageProps) {
  const worlds = useUniverseStore((s) => s.worlds);
  const searchQuery = useUniverseStore((s) => s.searchQuery);
  const setSearchQuery = useUniverseStore((s) => s.setSearchQuery);
  const genreFilter = useUniverseStore((s) => s.genreFilter);
  const setGenreFilter = useUniverseStore((s) => s.setGenreFilter);
  const selectWorld = useUniverseStore((s) => s.selectWorld);
  const enterWorld = useUniverseStore((s) => s.enterWorld);
  const favorites = useUniverseStore((s) => s.favorites);
  const progressByWorld = useUniverseStore((s) => s.progressByWorld);

  const publishedWorlds = useMemo(
    () => worlds.filter((w) => w.published).sort((a, b) => a.sortOrder - b.sortOrder),
    [worlds],
  );

  const genres = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const w of publishedWorlds) set.add(w.genre);
    return Array.from(set);
  }, [publishedWorlds]);

  const featuredWorld: WorldDefinition | undefined =
    publishedWorlds.find((w) => w.featured) || publishedWorlds[0];

  const filteredWorlds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedWorlds.filter((w) => {
      const matchesGenre = genreFilter === 'All' || w.genre === genreFilter;
      const matchesQuery =
        !q ||
        w.title.toLowerCase().includes(q) ||
        w.genre.toLowerCase().includes(q) ||
        w.atmosphere.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }, [publishedWorlds, genreFilter, searchQuery]);

  const recentWorlds = useMemo(
    () =>
      [...publishedWorlds]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [publishedWorlds],
  );

  return (
    <main className="flex-1">
      {/* Hero Cinema Showcase */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D49B4B]">
                Interactive Film Universe
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] text-balance text-[#F2EFE9]">
                Cinema you step inside and uncover.
              </h1>
              <p className="text-base text-[#A1A7B3] leading-relaxed max-w-xl">
                Walk through five original, atmospheric 3D worlds built with physically based lighting, spatial soundscapes, and multi-chapter environmental storytelling.
              </p>
            </div>

            {featuredWorld && (
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => enterWorld(featuredWorld.id)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Enter Featured World</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectWorld(featuredWorld.id)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/15 text-sm font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Dossier</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#A1A7B3]">
                  Featured Premiere: <span className="text-[#F2EFE9]">{featuredWorld.title}</span> · {featuredWorld.genre} · {featuredWorld.durationMinutes} min
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] lg:min-h-[430px] rounded-xl overflow-hidden border border-white/10 bg-[#111318]">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Stone observatory archway opening onto misty coastal monoliths"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 w-full">
                  <div>
                    <p className="text-xs text-[#D49B4B] font-medium">
                      Real-Time 3D &amp; Directed Sequences
                    </p>
                    <p className="font-display text-2xl font-semibold text-[#F2EFE9] mt-0.5">
                      Five Original Cinematic Worlds Ready to Explore
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Metrics Strip */}
        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#F2EFE9]">{publishedWorlds.length}</p>
            <p className="text-xs text-[#A1A7B3] mt-1">Explorable Worlds</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#F2EFE9]">
              {publishedWorlds.reduce((acc, w) => acc + w.chapters.length, 0)}
            </p>
            <p className="text-xs text-[#A1A7B3] mt-1">Interactive Chapters</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#F2EFE9]">
              {publishedWorlds.reduce((acc, w) => acc + w.storyNodes.length, 0)}
            </p>
            <p className="text-xs text-[#A1A7B3] mt-1">Directed Camera Events</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#F2EFE9]">WebGL + 2D</p>
            <p className="text-xs text-[#A1A7B3] mt-1">Accessible Dual Mode</p>
          </div>
        </div>
      </section>

      {/* Catalog Discovery & Filtering */}
      <section id="worlds-catalog" className="max-w-7xl mx-auto px-6 py-12 border-t border-white/10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F2EFE9]">
              Cinematic World Collection
            </h2>
            <p className="text-sm text-[#A1A7B3] mt-1">
              Select a universe to inspect its dossier, preview its narrative opening, or step directly inside.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#A1A7B3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search worlds, moods, or genres..."
              aria-label="Search cinematic worlds"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#111318] border border-white/12 text-sm text-[#F2EFE9] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D49B4B]"
            />
          </div>
        </div>

        {/* Interactive Genre Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#111318] border border-white/10 rounded-lg w-fit max-w-full overflow-x-auto">
          {genres.map((genre) => {
            const active = genreFilter === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setGenreFilter(genre)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D49B4B] text-[#090A0D]'
                    : 'text-[#A1A7B3] hover:text-[#F2EFE9]'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* World Grid */}
        {filteredWorlds.length === 0 ? (
          <div className="bg-[#111318] border border-white/10 rounded-xl p-12 text-center space-y-3">
            <Compass className="w-8 h-8 text-[#A1A7B3] mx-auto" />
            <p className="font-display text-2xl font-semibold">No matching worlds found</p>
            <p className="text-sm text-[#A1A7B3]">
              Try clearing your search query or selecting All genres.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setGenreFilter('All');
              }}
              className="px-4 py-2 rounded-lg bg-white/10 text-xs font-medium text-[#F2EFE9] hover:bg-white/15 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorlds.map((world, index) => {
              const isFav = favorites.includes(world.id);
              const prog = progressByWorld[world.id];
              return (
                <article
                  key={world.id}
                  className="group bg-[#111318] border border-white/10 rounded-xl overflow-hidden flex flex-col hover:border-white/25 transition-colors"
                >
                  <div
                    onClick={() => selectWorld(world.id)}
                    className="relative aspect-video bg-[#171A21] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={world.coverImage}
                      alt={`${world.title} cinematic cover`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(world.id);
                      }}
                      aria-label={isFav ? `Remove ${world.title} from saved worlds` : `Save ${world.title}`}
                      className="absolute top-3 right-3 p-2 rounded-lg bg-black/65 border border-white/15 text-[#F2EFE9] hover:border-[#D49B4B] transition-colors cursor-pointer"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isFav ? 'fill-[#D49B4B] text-[#D49B4B]' : 'text-[#F2EFE9]'}`}
                      />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      {/* Clean unboxed metadata (Zero-Pill Rule) */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A1A7B3]">
                        <span>0{index + 1}. {world.genre}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{world.durationMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span>{world.difficulty}</span>
                      </div>

                      <h3
                        onClick={() => selectWorld(world.id)}
                        className="font-display text-2xl font-semibold text-[#F2EFE9] group-hover:text-[#D49B4B] transition-colors cursor-pointer"
                      >
                        {world.title}
                      </h3>
                      <p className="text-sm text-[#A1A7B3] line-clamp-2 leading-relaxed">
                        {world.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                      <span className="text-xs text-[#A1A7B3] font-mono-tabular">
                        {prog ? `${prog.explorationPercent}% explored` : world.atmosphere}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => selectWorld(world.id)}
                          className="px-3 py-1.5 rounded-lg border border-white/12 text-xs font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => enterWorld(world.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Enter World
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Added & Production Craft */}
      <section className="max-w-7xl mx-auto px-6 py-12 border-t border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">Recently Added Releases</h2>
          <span className="text-xs text-[#A1A7B3]">Curated Originals</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentWorlds.map((rw) => (
            <button
              key={rw.id}
              type="button"
              onClick={() => selectWorld(rw.id)}
              className="text-left p-5 rounded-xl bg-[#111318] border border-white/10 hover:border-[#D49B4B]/50 transition-colors space-y-2 cursor-pointer"
            >
              <p className="text-xs text-[#D49B4B]">
                {rw.genre} · {rw.chapters.length} Chapters
              </p>
              <p className="font-display text-xl font-semibold text-[#F2EFE9]">{rw.title}</p>
              <p className="text-xs text-[#A1A7B3] line-clamp-2">{rw.subtitle}</p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
