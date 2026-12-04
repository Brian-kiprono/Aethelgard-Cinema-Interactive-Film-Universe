import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Play, Volume2 } from 'lucide-react';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { StoryNode, WorldDefinition } from '@/src/types/world';

interface StoryboardExplorerFallbackProps {
  world: WorldDefinition;
  reason: 'no-webgl' | 'user-choice';
}

export function StoryboardExplorerFallback({ world, reason }: StoryboardExplorerFallbackProps) {
  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const triggerStoryNode = useUniverseStore((s) => s.triggerStoryNode);
  const exitExploration = useUniverseStore((s) => s.exitExploration);
  const setStoryboardFallbackMode = useUniverseStore((s) => s.setStoryboardFallbackMode);

  const [selectedNodeId, setSelectedNodeId] = useState<string>(world.storyNodes[0]?.id || '');

  const completedSet = new Set(progress?.completedEventIds || []);
  const unlockedZones = new Set(progress?.unlockedZoneIds || []);
  const activeNode: StoryNode | undefined =
    world.storyNodes.find((n) => n.id === selectedNodeId) || world.storyNodes[0];

  const handleTrigger = (node: StoryNode) => {
    audioEngine.unlockFromGesture();
    audioEngine.playNarrativeCue(node.audioMood, 0);
    triggerStoryNode(node);
    setSelectedNodeId(node.id);
  };

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F2EFE9] flex flex-col">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={exitExploration}
            className="inline-flex items-center gap-2 text-sm text-[#A1A7B3] hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to World</span>
          </button>
          <span className="text-white/20" aria-hidden="true">|</span>
          <h1 className="font-display text-2xl font-semibold">{world.title}</h1>
        </div>
        {reason === 'user-choice' && (
          <button
            type="button"
            onClick={() => setStoryboardFallbackMode(false)}
            className="px-4 py-2 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
          >
            Switch to 3D Viewport
          </button>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 space-y-6">
          <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-[#111318]">
            <img
              src={world.coverImage}
              alt={`${world.title} atmospheric scene`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
              <p className="text-xs text-[#D49B4B] font-medium">
                {reason === 'no-webgl'
                  ? 'Accessible Storyboard Edition (WebGL Unavailable)'
                  : 'Accessible Storyboard Edition'}
              </p>
              <h2 className="font-display text-3xl font-semibold mt-1">{world.subtitle}</h2>
              <p className="text-sm text-[#D8D4CC] mt-2 max-w-2xl">{world.introNarration}</p>
            </div>
          </div>

          {activeNode && (
            <div className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#A1A7B3]">
                    Chapter {activeNode.chapterNumber} · {activeNode.locationName}
                  </p>
                  <h3 className="font-display text-2xl font-semibold mt-1">{activeNode.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleTrigger(activeNode)}
                  disabled={Boolean(
                    activeNode.requiredZoneId && !unlockedZones.has(activeNode.requiredZoneId),
                  )}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{completedSet.has(activeNode.id) ? 'Replay Sequence' : activeNode.promptLabel}</span>
                </button>
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#D49B4B]">
                  <Volume2 className="w-4 h-4" />
                  <span>{activeNode.recordingTitle} · {activeNode.speaker}</span>
                </div>
                <blockquote className="text-sm text-[#E4E0D8] leading-relaxed italic">
                  “{activeNode.transcript}”
                </blockquote>
                <p className="text-xs text-[#A1A7B3]">
                  Discovery Clue: <strong className="text-[#F2EFE9]">{activeNode.clueTitle}</strong> — {activeNode.clueSummary}
                </p>
              </div>
            </div>
          )}
        </section>

        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Story Sequence</h2>
              <span className="font-mono-tabular text-xs text-[#D49B4B]">
                {progress?.explorationPercent ?? 0}% Complete
              </span>
            </div>
            <div className="space-y-3">
              {world.storyNodes.map((node) => {
                const isDone = completedSet.has(node.id);
                const isLocked = Boolean(node.requiredZoneId && !unlockedZones.has(node.requiredZoneId));
                const isSelected = activeNode?.id === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => !isLocked && setSelectedNodeId(node.id)}
                    disabled={isLocked}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[#181C24] border-[#D49B4B]/60'
                        : 'bg-[#0D0F14] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#A1A7B3]">
                        Chapter {node.chapterNumber} · {node.locationName}
                      </span>
                      {isLocked ? (
                        <Lock className="w-4 h-4 text-[#A1A7B3]" />
                      ) : isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-[#78A87A]" />
                      ) : null}
                    </div>
                    <p className="text-sm font-semibold text-[#F2EFE9] mt-1">{node.title}</p>
                    <p className="text-xs text-[#A1A7B3] mt-1">
                      {isLocked ? 'Requires previous story discovery to unlock.' : node.clueSummary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
