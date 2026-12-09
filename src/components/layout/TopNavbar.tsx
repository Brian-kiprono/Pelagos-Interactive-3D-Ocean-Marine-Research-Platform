import React, { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { BRAND_CONFIG } from '@/src/app/config/brand.config';
import { usePlatform, type ActiveRoute } from '@/src/app/providers/PlatformContext';

const PRIMARY_NAV: Array<{ id: ActiveRoute; label: string }> = [
  { id: 'explore', label: 'Explore' },
  { id: 'dive', label: 'Dive 3D' },
  { id: 'species', label: 'Species' },
  { id: 'research', label: 'Research' },
  { id: 'data', label: 'Ocean Data' },
];

export const TopNavbar: React.FC = () => {
  const { route, setRoute, setSearchOpen } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: ActiveRoute) => {
    setRoute(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060D17]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('explore')}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 transition-colors hover:text-teal-300"
        >
          {BRAND_CONFIG.name.toUpperCase()}
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {PRIMARY_NAV.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-teal-300'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-teal-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + responsive menu toggle on mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700/80 bg-[#101D30] px-4 py-2 text-xs font-medium text-slate-100 whitespace-nowrap shrink-0 transition-colors hover:border-teal-400/60 hover:bg-[#16263D]"
            aria-label="Open global ocean search"
          >
            <Search className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-300 md:hidden hover:text-white"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#08111E] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium ${
                  route === item.id
                    ? 'bg-[#101D30] text-teal-300'
                    : 'text-slate-300 hover:bg-[#0D1829] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('vault')}
              className="min-h-[44px] rounded-lg px-3 text-left text-sm font-medium text-slate-300 hover:bg-[#0D1829] hover:text-white"
            >
              Field Log & Account
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="min-h-[44px] rounded-lg px-3 text-left text-sm font-medium text-slate-300 hover:bg-[#0D1829] hover:text-white"
            >
              Architecture & About
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
