import { useUniverseStore } from '@/src/stores/useUniverseStore';

export function Footer() {
  const setRoute = useUniverseStore((s) => s.setRoute);
  const selectWorld = useUniverseStore((s) => s.selectWorld);

  return (
    <footer className="border-t border-white/10 bg-[#090A0D] text-[#A1A7B3]">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <p className="font-display text-2xl font-semibold text-[#F2EFE9] tracking-tight">
            Aethelgard
          </p>
          <p className="mt-3 text-sm leading-relaxed max-w-sm">
            An interactive film universe pairing real-time WebGL exploration, environmental
            storytelling, and directed cinematic sequences.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-[#D49B4B]">
            Directory
          </p>
          <div className="flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() => setRoute('discover')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Discover Worlds
            </button>
            <button
              type="button"
              onClick={() => selectWorld('last-city', 'world-detail')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Featured Film: Meridian Rain
            </button>
            <button
              type="button"
              onClick={() => setRoute('account')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Explorer Archive & Settings
            </button>
            <button
              type="button"
              onClick={() => setRoute('studio')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Worldbuilder Studio
            </button>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-[#D49B4B]">
            Accessibility & Controls
          </p>
          <p className="leading-relaxed">
            Use WASD or Arrow keys to move, mouse or touch to look, E to inspect story objects,
            and M to open the Storyboard 2D explorer anytime.
          </p>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A7B3]/80">
          <p>© {new Date().getFullYear()} Aethelgard Interactive Cinema. MIT Licensed.</p>
          <p>WebGL2 · Spatial Web Audio · Storyboard Accessible</p>
        </div>
      </div>
    </footer>
  );
}
