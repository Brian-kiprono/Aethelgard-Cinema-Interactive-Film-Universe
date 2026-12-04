import { BookOpen, CheckCircle2, Lock, MapPin, Play, X } from 'lucide-react';
import { audioEngine } from '@/src/engine/audio/AudioEngine';
import { useUniverseStore } from '@/src/stores/useUniverseStore';
import type { WorldDefinition } from '@/src/types/world';

interface StoryJournalModalProps {
  world: WorldDefinition;
  open: boolean;
  onClose: () => void;
}

export function StoryJournalModal({ world, open, onClose }: StoryJournalModalProps) {
  const progress = useUniverseStore((s) => s.progressByWorld[world.id]);
  const replayStoryNode = useUniverseStore((s) => s.replayStoryNode);
  const teleportToPosition = useUniverseStore((s) => s.teleportToPosition);

  if (!open) return null;

  const completedSet = new Set(progress?.completedEventIds || []);
  const unlockedZones = new Set(progress?.unlockedZoneIds || []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-journal-title"
    >
      <div className="bg-[#111318] border border-white/12 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#D49B4B]" />
            <div>
              <h2 id="story-journal-title" className="font-display text-2xl font-semibold">
                {world.title} — Field Journal
              </h2>
              <p className="text-xs text-[#A1A7B3]">
                Chapter {progress?.currentChapter || 1} of {world.chapters.length} ·{' '}
                <span className="font-mono-tabular">{progress?.explorationPercent || 0}%</span> Discovered
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="p-2 rounded-lg text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A1A7B3]">
              Story Chapters
            </h3>
            <div className="space-y-2.5">
              {world.chapters.map((ch) => (
                <div
                  key={ch.number}
                  className="p-4 rounded-lg bg-[#0B0D11] border border-white/10 space-y-1"
                >
                  <p className="text-xs text-[#D49B4B] font-medium">Chapter 0{ch.number}</p>
                  <p className="text-sm font-semibold text-[#F2EFE9]">{ch.title}</p>
                  <p className="text-xs text-[#A1A7B3]">{ch.synopsis}</p>
                  <p className="text-xs text-[#D8D4CC] pt-1">Objective: {ch.objective}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A1A7B3]">
              Interactive Locations & Cinematic Replays
            </h3>
            <div className="space-y-3">
              {world.storyNodes.map((node) => {
                const isDone = completedSet.has(node.id);
                const isLocked = Boolean(node.requiredZoneId && !unlockedZones.has(node.requiredZoneId));

                return (
                  <div
                    key={node.id}
                    className="p-4 rounded-lg bg-[#0B0D11] border border-white/10 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#A1A7B3]">
                          <span>Chapter {node.chapterNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.locationName}</span>
                          {isDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#78A87A]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Discovered
                              </span>
                            </>
                          )}
                          {isLocked && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#A1A7B3]">
                                <Lock className="w-3.5 h-3.5" /> Locked
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[#F2EFE9] mt-1">{node.title}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() => {
                              teleportToPosition([
                                node.position[0],
                                node.position[1] + 1.2,
                                node.position[2] + 3.2,
                              ]);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 text-xs text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Travel Here</span>
                          </button>
                        )}
                        {isDone && (
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.unlockFromGesture();
                              audioEngine.playNarrativeCue(node.audioMood, 0);
                              replayStoryNode(node);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#D49B4B] text-[#090A0D] text-xs font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Replay Shot</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isDone && (
                      <div className="border-t border-white/10 pt-2.5 text-xs text-[#A1A7B3] space-y-1">
                        <p className="text-[#E4E0D8] font-medium">{node.clueTitle}</p>
                        <p>{node.clueSummary}</p>
                        <p className="italic text-[#D8D4CC] pt-1">“{node.transcript}”</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
