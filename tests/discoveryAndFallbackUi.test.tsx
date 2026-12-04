import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BUILTIN_WORLDS } from '@/src/data/worldsRegistry';
import { DiscoveryPage } from '@/src/features/discovery/DiscoveryPage';
import { StoryboardExplorerFallback } from '@/src/features/exploration/StoryboardExplorerFallback';
import { useUniverseStore } from '@/src/stores/useUniverseStore';

describe('Discovery Catalog & Accessible Storyboard Fallback UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useUniverseStore.setState({
      route: 'discover',
      selectedWorldId: 'lost-civilization',
      worlds: BUILTIN_WORLDS,
      searchQuery: '',
      genreFilter: 'All',
      progressByWorld: {},
    });
  });

  it('renders all 5 built-in worlds and filters by search query', () => {
    render(<DiscoveryPage onToggleFavorite={() => {}} />);

    expect(screen.getAllByText('Sunken Sanctuary of Solara').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Sector 9 — Meridian Rain').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Vaelor Hollow').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Kepler Basin — Outpost 04').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Blackwood Manor').length).toBeGreaterThanOrEqual(1);

    const searchInput = screen.getByRole('searchbox', { name: /Search cinematic worlds/i });
    fireEvent.change(searchInput, { target: { value: 'Kepler' } });

    expect(screen.getByText(/01\. Space Exploration/i)).toBeInTheDocument();
    expect(screen.queryByText(/01\. Archaeological Mystery/i)).not.toBeInTheDocument();
  });

  it('allows triggering interactive story nodes in 2D Storyboard fallback mode', () => {
    const lastCity = BUILTIN_WORLDS.find((w) => w.id === 'last-city')!;
    useUniverseStore.setState({ selectedWorldId: 'last-city', route: 'explore' });

    render(<StoryboardExplorerFallback world={lastCity} reason="no-webgl" />);

    expect(
      screen.getByText(/Accessible Storyboard Edition \(WebGL Unavailable\)/i),
    ).toBeInTheDocument();

    const triggerBtn = screen.getByRole('button', { name: lastCity.storyNodes[0].promptLabel });
    fireEvent.click(triggerBtn);

    expect(useUniverseStore.getState().progressByWorld['last-city']?.completedEventIds).toContain(
      lastCity.storyNodes[0].id,
    );
  });
});
