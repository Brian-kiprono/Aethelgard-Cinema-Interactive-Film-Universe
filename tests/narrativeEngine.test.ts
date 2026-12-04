import { beforeEach, describe, expect, it } from 'vitest';
import { BUILTIN_WORLDS } from '@/src/data/worldsRegistry';
import { useUniverseStore } from '@/src/stores/useUniverseStore';

describe('Interactive Narrative Progression Engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useUniverseStore.setState({
      route: 'discover',
      selectedWorldId: 'last-city',
      favorites: [],
      progressByWorld: {},
      activePlayback: null,
      introActive: false,
    });
  });

  it('triggers Last City car door sequence, records clue, and unlocks Relay 04 zone', () => {
    const store = useUniverseStore.getState();
    const lastCity = BUILTIN_WORLDS.find((w) => w.id === 'last-city')!;
    expect(lastCity).toBeDefined();

    store.enterWorld('last-city', true);
    expect(useUniverseStore.getState().route).toBe('explore');

    const carDoorNode = lastCity.storyNodes.find((n) => n.id === 'city-vehicle')!;
    expect(carDoorNode).toBeDefined();
    expect(carDoorNode.unlocksZoneId).toBe('relay-shelter');

    store.triggerStoryNode(carDoorNode);

    const stateAfter = useUniverseStore.getState();
    const progress = stateAfter.progressByWorld['last-city'];
    expect(progress).toBeDefined();
    expect(progress.completedEventIds).toContain('city-vehicle');
    expect(progress.discoveredClueIds).toContain(carDoorNode.clueTitle);
    expect(progress.unlockedZoneIds).toContain('relay-shelter');
    expect(progress.explorationPercent).toBeGreaterThan(0);
    expect(stateAfter.activePlayback?.node.id).toBe('city-vehicle');
  });

  it('toggles favorites and persists preferences cleanly', () => {
    const store = useUniverseStore.getState();
    store.toggleFavorite('beyond-earth');
    expect(useUniverseStore.getState().favorites).toContain('beyond-earth');

    store.toggleFavorite('beyond-earth');
    expect(useUniverseStore.getState().favorites).not.toContain('beyond-earth');

    store.updatePreferences({ qualityTier: 'LOW', muted: true });
    expect(useUniverseStore.getState().preferences.qualityTier).toBe('LOW');
    expect(useUniverseStore.getState().preferences.muted).toBe(true);
  });
});
