import { describe, expect, it } from 'vitest';
import { BUILTIN_WORLDS, WorldRegistry } from '@/src/data/worldsRegistry';
import { WorldDefinitionSchema } from '@/src/types/world';

describe('World Registry & Schema Contracts', () => {
  it('validates all five built-in cinematic worlds against WorldDefinitionSchema', () => {
    expect(BUILTIN_WORLDS.length).toBe(5);
    const ids = new Set<string>();

    for (const world of BUILTIN_WORLDS) {
      const parsed = WorldDefinitionSchema.safeParse(world);
      expect(parsed.success).toBe(true);
      expect(world.chapters.length).toBeGreaterThanOrEqual(3);
      expect(world.storyNodes.length).toBeGreaterThanOrEqual(3);
      expect(ids.has(world.id)).toBe(false);
      ids.add(world.id);
    }
  });

  it('supports modular runtime world registration without rebuilding', () => {
    const registry = new WorldRegistry(BUILTIN_WORLDS);
    const base = BUILTIN_WORLDS[0];

    const customWorld = registry.registerWorld({
      ...base,
      id: 'orbital-archive-test',
      title: 'Orbital Archive',
      sortOrder: 99,
      published: true,
      featured: false,
    });

    expect(customWorld.id).toBe('orbital-archive-test');
    expect(registry.getAll(true).some((w) => w.id === 'orbital-archive-test')).toBe(true);
    expect(registry.getGenres()).toContain('Archaeological Mystery');
    expect(registry.getById('orbital-archive-test')?.title).toBe('Orbital Archive');

    registry.removeWorld('orbital-archive-test');
    expect(registry.getById('orbital-archive-test')).toBeUndefined();
  });
});
