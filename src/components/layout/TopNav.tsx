import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useUniverseStore, type AppRoute } from '@/src/stores/useUniverseStore';

export function TopNav() {
  const route = useUniverseStore((s) => s.route);
  const setRoute = useUniverseStore((s) => s.setRoute);
  const authSession = useUniverseStore((s) => s.authSession);
  const setAuthModalOpen = useUniverseStore((s) => s.setAuthModalOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (target: AppRoute) => {
    setRoute(target);
    setMobileOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navItems: Array<{ label: string; route: AppRoute; scrollAnchor?: string }> = [
    { label: 'Discover', route: 'discover' },
    { label: 'Worlds', route: 'discover', scrollAnchor: 'worlds-catalog' },
    { label: 'Account', route: 'account' },
    { label: 'Studio', route: 'studio' },
  ];

  const handleNavClick = (item: { label: string; route: AppRoute; scrollAnchor?: string }) => {
    setRoute(item.route);
    setMobileOpen(false);
    if (item.scrollAnchor) {
      setTimeout(() => {
        document.getElementById(item.scrollAnchor!)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#090A0D]/95 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('discover')}
          className="font-display text-2xl font-semibold tracking-tight text-[#F2EFE9] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#D49B4B] transition-colors"
        >
          Aethelgard
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A7B3]" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active =
              route === item.route &&
              !(item.label === 'Worlds' && route === 'discover');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer border-b ${
                  active
                    ? 'text-[#F2EFE9] border-[#D49B4B]'
                    : 'border-transparent hover:text-[#F2EFE9] hover:border-white/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {authSession.mode === 'firebase' ? (
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-4 py-2 rounded-lg bg-[#171A21] border border-white/12 text-xs font-semibold text-[#F2EFE9] hover:border-[#D49B4B]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[160px] truncate"
            >
              {authSession.displayName}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#D49B4B] text-xs font-semibold text-[#090A0D] hover:bg-[#E2AD63] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/5 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-white/10 px-6 py-4 flex flex-col gap-3 bg-[#0D0F14]" aria-label="Mobile Navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item)}
              className="text-left py-2 text-sm font-medium text-[#F2EFE9] hover:text-[#D49B4B] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
