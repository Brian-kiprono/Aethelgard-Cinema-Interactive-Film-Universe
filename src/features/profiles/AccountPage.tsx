import { LogOut, UserCheck } from 'lucide-react';
import { signOutAccount } from '@/src/backend/services/authService';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { QualityTier } from '@/src/types/world';

export function AccountPage() {
  const authSession = useUniverseStore((s) => s.authSession);
  const setAuthModalOpen = useUniverseStore((s) => s.setAuthModalOpen);
  const worlds = useUniverseStore((s) => s.worlds);
  const favorites = useUniverseStore((s) => s.favorites);
  const progressByWorld = useUniverseStore((s) => s.progressByWorld);
  const preferences = useUniverseStore((s) => s.preferences);
  const updatePreferences = useUniverseStore((s) => s.updatePreferences);
  const enterWorld = useUniverseStore((s) => s.enterWorld);
  const selectWorld = useUniverseStore((s) => s.selectWorld);

  const savedWorlds = worlds.filter((w) => favorites.includes(w.id));

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10 space-y-10">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          {authSession.photoURL ? (
            <img
              src={authSession.photoURL}
              alt={authSession.displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-white/15"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#171A21] border border-white/15 flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-[#D49B4B]" />
            </div>
          )}
          <div>
            <p className="text-xs text-[#D49B4B]">
              {authSession.mode === 'firebase' ? 'Authenticated Cloud Account' : 'Local Guest Session'}
            </p>
            <h1 className="font-display text-3xl font-semibold">{authSession.displayName}</h1>
            <p className="text-xs text-[#A1A7B3]">
              {authSession.email ? `${authSession.email} · Role: ${authSession.role}` : 'Sign in to sync saved worlds and chapters across devices.'}
            </p>
          </div>
        </div>

        <div>
          {authSession.mode === 'firebase' ? (
            <button
              type="button"
              onClick={() => void signOutAccount()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-[#F2EFE9] hover:bg-white/5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] cursor-pointer"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Worlds & Exploration Progress */}
        <section className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Saved Worlds</h2>
            {savedWorlds.length === 0 ? (
              <div className="bg-[#111318] border border-white/10 rounded-xl p-6 text-sm text-[#A1A7B3]">
                You have not bookmarked any worlds yet. Use the bookmark icon on any world card to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedWorlds.map((w) => (
                  <div
                    key={w.id}
                    className="bg-[#111318] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-[#D49B4B]">{w.genre}</p>
                      <p className="font-display text-xl font-semibold mt-0.5">{w.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectWorld(w.id)}
                        className="px-3 py-1.5 rounded border border-white/12 text-xs text-[#F2EFE9] hover:bg-white/5 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => enterWorld(w.id)}
                        className="px-3 py-1.5 rounded bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] cursor-pointer"
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Exploration Progress</h2>
            <div className="space-y-3">
              {worlds.map((w) => {
                const prog = progressByWorld[w.id];
                const pct = prog?.explorationPercent ?? 0;
                return (
                  <div
                    key={w.id}
                    className="bg-[#111318] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#F2EFE9]">{w.title}</span>
                        <span className="font-mono-tabular text-xs text-[#D49B4B]">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-[#D49B4B]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => enterWorld(w.id)}
                      className="px-3.5 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-[#F2EFE9] hover:bg-white/5 cursor-pointer whitespace-nowrap"
                    >
                      {pct > 0 ? 'Resume' : 'Start'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Audio, Graphics Quality & Accessibility Preferences */}
        <aside className="lg:col-span-5">
          <div className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold">Playback &amp; Rendering</h2>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F2EFE9]">Adaptive Rendering Quality</p>
              <div className="grid grid-cols-3 gap-2">
                {(['HIGH', 'BALANCED', 'LOW'] as QualityTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => updatePreferences({ qualityTier: tier })}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      preferences.qualityTier === tier
                        ? 'bg-[#D49B4B] text-[#090A0D] border-[#D49B4B]'
                        : 'bg-[#0B0D11] text-[#A1A7B3] border-white/10 hover:text-[#F2EFE9]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#A1A7B3]">
                Controls shadow map resolution, particle density, and adaptive pixel ratio.
              </p>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <label className="block text-xs text-[#A1A7B3]">
                Master Volume ({Math.round(preferences.masterVolume * 100)}%)
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.masterVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updatePreferences({ masterVolume: v });
                    audioEngine.applySettings({ ...preferences, masterVolume: v });
                  }}
                  className="w-full mt-1 accent-[#D49B4B]"
                />
              </label>

              <label className="block text-xs text-[#A1A7B3]">
                Ambient Soundscape ({Math.round(preferences.musicVolume * 100)}%)
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.musicVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updatePreferences({ musicVolume: v });
                    audioEngine.applySettings({ ...preferences, musicVolume: v });
                  }}
                  className="w-full mt-1 accent-[#D49B4B]"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-[#F2EFE9] pt-2 cursor-pointer">
                <span>Mute All Audio</span>
                <input
                  type="checkbox"
                  checked={preferences.muted}
                  onChange={(e) => {
                    const m = e.target.checked;
                    updatePreferences({ muted: m });
                    audioEngine.applySettings({ ...preferences, muted: m });
                  }}
                  className="accent-[#D49B4B] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-[#F2EFE9] pt-1 cursor-pointer">
                <span>Reduced Motion &amp; Skip Camera Sweeps</span>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
                  className="accent-[#D49B4B] w-4 h-4"
                />
              </label>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
