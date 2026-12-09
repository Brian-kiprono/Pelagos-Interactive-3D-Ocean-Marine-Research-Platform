import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  searchService,
  type SearchResultItem,
  type SearchResultType,
} from '@/src/services/search/searchService';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import type { BiomeId } from '@/src/types/ocean';

const FILTER_TABS: Array<{ id: SearchResultType | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'species', label: 'Species' },
  { id: 'location', label: 'Locations' },
  { id: 'expedition', label: 'Expeditions' },
  { id: 'discovery', label: 'Discoveries' },
  { id: 'biome', label: 'Biomes' },
];

export const SearchModal: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    openSpeciesDetail,
    openExpeditionDetail,
    openDiscoveryDetail,
    descendIntoBiome,
    setRoute,
  } = usePlatform();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchResultType | 'all'>('all');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    setLoading(true);
    setError(null);
    searchService
      .search(query, filter)
      .then((res) => {
        if (active) setResults(res);
      })
      .catch(() => {
        if (active) setError('Search index failed to respond.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, filter, searchOpen]);

  if (!searchOpen) return null;

  const handleSelect = (item: SearchResultItem) => {
    setSearchOpen(false);
    if (item.type === 'species') openSpeciesDetail(item.id);
    else if (item.type === 'expedition') openExpeditionDetail(item.id);
    else if (item.type === 'discovery') openDiscoveryDetail(item.id);
    else if (item.type === 'biome') descendIntoBiome(item.id as BiomeId);
    else if (item.type === 'location' || item.type === 'ocean') setRoute('explore');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Ocean Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-700/70 bg-[#0B1524] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-teal-300 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search marine species, ocean basins, expeditions, vents..."
            aria-label="Search marine database"
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-white px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/80 bg-[#08101C] px-4 py-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === tab.id
                  ? 'bg-[#16263D] text-teal-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Suggestions when query is empty */}
        {!query && (
          <div className="border-b border-slate-800/70 px-4 py-2.5 text-xs text-slate-400">
            <span className="mr-2 text-slate-500">Suggested:</span>
            {searchService.getSuggestions().map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="mr-3 inline-block py-1 text-slate-300 underline decoration-slate-700 underline-offset-4 hover:text-teal-300"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto divide-y divide-slate-800/70">
          {loading && (
            <p className="p-6 text-center text-sm text-slate-400">Searching catalog...</p>
          )}
          {error && (
            <p className="p-6 text-center text-sm text-orange-400">{error}</p>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-200">No matching ocean records</p>
              <p className="mt-1 text-xs text-slate-400">
                Try searching by ocean basin (Pacific, Arctic), species (Manta, Anglerfish), or phenomenon (Hydrothermal).
              </p>
            </div>
          )}
          {!loading &&
            !error &&
            results.map((item) => (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                onClick={() => handleSelect(item)}
                className="flex w-full items-start justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-[#101D30]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="capitalize text-teal-300">{item.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.subtitle}</span>
                  </div>
                  <p className="mt-1 font-medium text-slate-100">{item.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{item.summary}</p>
                </div>
                <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};
