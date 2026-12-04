import { useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { sharedPlayerInput } from '@/src/engine/controls/PlayerInputContext';
import { StoryJournalModal } from '@/src/features/storytelling/StoryJournalModal';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { QualityTier, WorldDefinition } from '@/src/types/world';

interface ExplorationHudProps {
  world: WorldDefinition;
}

export function ExplorationHud({ world }: ExplorationHudProps) {
  const introActive = useUniverseStore((s) => s.introActive);
  const setIntroActive = useUniverseStore((s) => s.setIntroActive);
  const activePlayback = useUniverseStore((s) => s.activePlayback);
  const stopNarrativePlayback = useUniverseStore((s) => s.stopNarrativePlayback);
  const nearbyNodeId = useUniverseStore((s) => s.nearbyNodeId);
  const triggerStoryNode = useUniverseStore((s) => s.triggerStoryNode);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const setCameraMode = useUniverseStore((s) => s.setCameraMode);
  const hudCollapsed = useUniverseStore((s) => s.hudCollapsed);
  const toggleHudCollapsed = useUniverseStore((s) => s.toggleHudCollapsed);
  const pauseMenuOpen = useUniverseStore((s) => s.pauseMenuOpen);
  const setPauseMenuOpen = useUniverseStore((s) => s.setPauseMenuOpen);
  const storyJournalOpen = useUniverseStore((s) => s.storyJournalOpen);
  const setStoryJournalOpen = useUniverseStore((s) => s.setStoryJournalOpen);
  const setStoryboardFallbackMode = useUniverseStore((s) => s.setStoryboardFallbackMode);
  const requestPlayerReset = useUniverseStore((s) => s.requestPlayerReset);
  const exitExploration = useUniverseStore((s) => s.exitExploration);
  const preferences = useUniverseStore((s) => s.preferences);
  const updatePreferences = useUniverseStore((s) => s.updatePreferences);
  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);

  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });

  const nearbyNode = nearbyNodeId ? world.storyNodes.find((n) => n.id === nearbyNodeId) : null;
  const currentChapterObj =
    world.chapters.find((c) => c.number === (progress?.currentChapter || 1)) || world.chapters[0];

  const handleToggleMute = () => {
    audioEngine.unlockFromGesture();
    const nextMuted = !preferences.muted;
    updatePreferences({ muted: nextMuted });
    audioEngine.applySettings({ ...preferences, muted: nextMuted });
  };

  const handleInteract = () => {
    if (!nearbyNode) return;
    audioEngine.unlockFromGesture();
    audioEngine.playNarrativeCue(nearbyNode.audioMood, 0);
    triggerStoryNode(nearbyNode);
  };

  const handleJoyStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    joyOriginRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleJoyMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!joyOriginRef.current) return;
    const touch = e.touches[0];
    const maxR = 36;
    const dx = Math.max(-maxR, Math.min(maxR, touch.clientX - joyOriginRef.current.x));
    const dy = Math.max(-maxR, Math.min(maxR, touch.clientY - joyOriginRef.current.y));
    setJoyKnob({ x: dx, y: dy });
    sharedPlayerInput.joyX = dx / maxR;
    sharedPlayerInput.joyY = dy / maxR;
  };

  const handleJoyEnd = () => {
    joyOriginRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    sharedPlayerInput.joyX = 0;
    sharedPlayerInput.joyY = 0;
  };

  return (
    <>
      {/* Minimal Top-Left World Header (never obstructs central viewport) */}
      {!introActive && !activePlayback && (
        <div className="fixed top-4 left-4 z-20 flex items-center gap-3">
          <button
            type="button"
            onClick={exitExploration}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0C0E13]/92 border border-white/12 text-xs font-medium text-[#F2EFE9] hover:border-[#D49B4B]/60 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit World</span>
          </button>
          <div className="hidden sm:block px-3.5 py-2 rounded-lg bg-[#0C0E13]/92 border border-white/12">
            <p className="text-xs font-semibold text-[#F2EFE9]">{world.title}</p>
            <p className="text-[11px] text-[#A1A7B3]">
              Ch. {currentChapterObj.number}: {currentChapterObj.title} ·{' '}
              <span className="font-mono-tabular text-[#D49B4B]">
                {progress?.explorationPercent ?? 0}%
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Proximity Interaction Prompt */}
      {!introActive && !activePlayback && nearbyNode && !pauseMenuOpen && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={handleInteract}
            className="px-5 py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold shadow-lg hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
          >
            Press E · {nearbyNode.promptLabel} ({nearbyNode.title})
          </button>
        </div>
      )}

      {/* Cinematic Intro Letterbox Overlay */}
      {introActive && (
        <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between">
          <div className="h-14 bg-black/95 border-b border-white/10 px-6 flex items-center justify-between pointer-events-auto">
            <span className="text-xs uppercase tracking-[0.2em] text-[#D49B4B]">
              {world.introShot.label}
            </span>
            <button
              type="button"
              onClick={() => setIntroActive(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-white/20 text-xs font-medium text-[#F2EFE9] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Skip Intro</span>
            </button>
          </div>
          <div className="bg-black/95 border-t border-white/10 px-6 py-6 text-center pointer-events-auto">
            <h2 className="font-display text-3xl font-semibold text-[#F2EFE9]">{world.title}</h2>
            <p className="text-sm text-[#D8D4CC] max-w-2xl mx-auto mt-2 leading-relaxed">
              {world.introNarration}
            </p>
          </div>
        </div>
      )}

      {/* Active Story Sequence Letterbox & Transcript */}
      {activePlayback && (
        <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between">
          <div className="h-14 bg-black/95 border-b border-white/10 px-6 flex items-center justify-between pointer-events-auto">
            <div className="text-xs text-[#D49B4B]">
              <span>{activePlayback.shot.label}</span>
              <span className="text-white/30 mx-2" aria-hidden="true">·</span>
              <span className="text-[#A1A7B3]">{activePlayback.node.recordingTitle}</span>
            </div>
            <button
              type="button"
              onClick={stopNarrativePlayback}
              className="px-4 py-1.5 rounded-md bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer"
            >
              Continue Exploring
            </button>
          </div>

          <div className="bg-black/95 border-t border-white/10 px-6 py-5 pointer-events-auto">
            <div className="max-w-3xl mx-auto space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A7B3]">
                <span className="font-semibold text-[#F2EFE9]">{activePlayback.node.speaker}</span>
                {activePlayback.node.unlocksZoneId && (
                  <span className="text-[#78A87A]">New Location Unlocked</span>
                )}
              </div>
              <p className="text-sm sm:text-base text-[#F2EFE9] leading-relaxed">
                “{activePlayback.node.transcript}”
              </p>
              <p className="text-xs text-[#A1A7B3] pt-1">
                Clue Recorded: <strong className="text-[#D49B4B]">{activePlayback.node.clueTitle}</strong> — {activePlayback.node.clueSummary}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Touch Joystick & Jump/Interact Controls */}
      {!introActive && !activePlayback && !pauseMenuOpen && (
        <div className="fixed bottom-24 left-4 z-20 md:hidden flex items-center gap-3">
          <div
            onTouchStart={handleJoyStart}
            onTouchMove={handleJoyMove}
            onTouchEnd={handleJoyEnd}
            className="w-24 h-24 rounded-full bg-[#0C0E13]/85 border border-white/15 relative flex items-center justify-center touch-none"
            aria-label="Movement joystick"
          >
            <div
              className="w-10 h-10 rounded-full bg-[#D49B4B]/80 border border-white/25"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              sharedPlayerInput.jump = true;
            }}
            className="px-4 py-3 rounded-lg bg-[#0C0E13]/90 border border-white/15 text-xs font-semibold text-[#F2EFE9]"
          >
            Jump
          </button>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {!introActive && !activePlayback && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[94vw]">
          <button
            type="button"
            onClick={toggleHudCollapsed}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0C0E13]/92 border border-white/12 text-[11px] font-medium text-[#A1A7B3] hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            {hudCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{hudCollapsed ? 'Show Controls (H)' : 'Hide Controls (H)'}</span>
          </button>

          {!hudCollapsed && (
            <div className="bg-[#0C0E13]/95 border border-white/12 rounded-xl px-3 py-2 flex flex-wrap items-center justify-center gap-1.5 shadow-2xl">
              <button
                type="button"
                onClick={() => setStoryJournalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D49B4B]" />
                <span>Journal & Waypoints</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCameraMode(cameraMode === 'third-person' ? 'first-person' : 'third-person')
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5 text-[#A1A7B3]" />
                <span>{cameraMode === 'third-person' ? '3rd Person (C)' : '1st Person (C)'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                {preferences.muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#A1A7B3]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#D49B4B]" />
                )}
                <span>{preferences.muted ? 'Muted' : 'Sound On'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAudioDrawerOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Quality: {preferences.qualityTier}</span>
              </button>

              <button
                type="button"
                onClick={requestPlayerReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setPauseMenuOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Menu</span>
              </button>
            </div>
          )}

          {!hudCollapsed && audioDrawerOpen && (
            <div className="mt-2 bg-[#0C0E13]/95 border border-white/12 rounded-xl p-4 w-80 sm:w-96 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F2EFE9]">Graphics Quality</span>
                <div className="flex items-center gap-1">
                  {(['HIGH', 'BALANCED', 'LOW'] as QualityTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => updatePreferences({ qualityTier: tier })}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        preferences.qualityTier === tier
                          ? 'bg-[#D49B4B] text-[#090A0D]'
                          : 'bg-white/5 text-[#A1A7B3] hover:text-[#F2EFE9]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block text-xs text-[#A1A7B3]">
                Master Volume ({Math.round(preferences.masterVolume * 100)}%)
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.masterVolume}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updatePreferences({ masterVolume: val });
                    audioEngine.applySettings({ ...preferences, masterVolume: val });
                  }}
                  className="w-full mt-1 accent-[#D49B4B]"
                />
              </label>
              <label className="block text-xs text-[#A1A7B3]">
                Effects & Spatial Audio ({Math.round(preferences.sfxVolume * 100)}%)
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.sfxVolume}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updatePreferences({ sfxVolume: val });
                    audioEngine.applySettings({ ...preferences, sfxVolume: val });
                  }}
                  className="w-full mt-1 accent-[#D49B4B]"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {/* Pause & Controls Reference Modal */}
      {pauseMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Exploration Menu"
        >
          <div className="bg-[#111318] border border-white/12 rounded-xl max-w-md w-full p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold">{world.title}</h2>
            <div className="text-xs text-[#A1A7B3] space-y-1.5 border-y border-white/10 py-4">
              <p><strong className="text-[#F2EFE9]">Move:</strong> WASD or Arrow Keys</p>
              <p><strong className="text-[#F2EFE9]">Look Around:</strong> Drag Mouse or Touch</p>
              <p><strong className="text-[#F2EFE9]">Sprint / Jump:</strong> Shift / Space</p>
              <p><strong className="text-[#F2EFE9]">Interact:</strong> E or Click Beacon</p>
              <p><strong className="text-[#F2EFE9]">Camera / Hide HUD:</strong> C / H</p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPauseMenuOpen(false)}
                className="w-full py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer"
              >
                Resume Exploration
              </button>
              <button
                type="button"
                onClick={() => {
                  setPauseMenuOpen(false);
                  setStoryboardFallbackMode(true);
                }}
                className="w-full py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer"
              >
                Switch to Lightweight 2D Storyboard
              </button>
              <button
                type="button"
                onClick={exitExploration}
                className="w-full py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer"
              >
                Exit to World Overview
              </button>
            </div>
          </div>
        </div>
      )}

      <StoryJournalModal
        world={world}
        open={storyJournalOpen}
        onClose={() => setStoryJournalOpen(false)}
      />
    </>
  );
}
