import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Compass,
  Droplets,
  Globe2,
  Layers,
  MapPin,
  Navigation,
  RefreshCw,
  Waves,
} from 'lucide-react';
import { QUALITY_PRESETS, type QualityTier } from '@/src/app/config/brand.config';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { BIOMES, OCEAN_BASINS, OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { EXPEDITIONS_DATA } from '@/src/data/expeditions/expeditionsData';
import { detectWebGLSupport } from '@/src/scene/core/rendererFactory';
import { GlobeEngine } from '@/src/scene/globe/GlobeEngine';
import {
  fetchLiveMarineConditions,
  type LiveMarineConditions,
} from '@/src/services/api/scientificApis';
import type { BiomeId, OceanBasinId, OceanLocation } from '@/src/types/ocean';

export const GlobalExploreView: React.FC = () => {
  const {
    descendIntoBiome,
    openSpeciesDetail,
    openExpeditionDetail,
    qualityTier,
    setQualityTier,
    collection,
    toggleLocationBookmark,
  } = usePlatform();

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const webglSupport = useMemo(() => detectWebGLSupport(), []);

  const [oceanFilter, setOceanFilter] = useState<OceanBasinId | 'all'>('all');
  const [biomeFilter, setBiomeFilter] = useState<BiomeId | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<OceanLocation>(OCEAN_LOCATIONS[0]);
  const [hoverInfo, setHoverInfo] = useState<{
    loc: OceanLocation;
    x: number;
    y: number;
  } | null>(null);
  const [showCurrents, setShowCurrents] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);

  const [liveConditions, setLiveConditions] = useState<LiveMarineConditions | null>(null);
  const [liveStatus, setLiveStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [liveError, setLiveError] = useState<string | null>(null);

  const filteredLocations = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return OCEAN_LOCATIONS.filter((loc) => {
      if (oceanFilter !== 'all' && loc.oceanId !== oceanFilter) return false;
      if (biomeFilter !== 'all' && loc.biomeId !== biomeFilter) return false;
      if (
        q &&
        !loc.name.toLowerCase().includes(q) &&
        !loc.region.toLowerCase().includes(q) &&
        !loc.countryOrTerritory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [oceanFilter, biomeFilter, searchText]);

  useEffect(() => {
    if (!webglSupport.supported || !canvasMountRef.current) return;
    const engine = new GlobeEngine(canvasMountRef.current, qualityTier, {
      onSelectLocation: (loc) => {
        setSelectedLocation(loc);
      },
      onHoverLocation: (loc, screenPos) => {
        if (loc && screenPos) {
          setHoverInfo({ loc, x: screenPos.x, y: screenPos.y });
        } else {
          setHoverInfo(null);
        }
      },
    });
    engine.setSelectedLocation(selectedLocation.id);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [webglSupport.supported, qualityTier]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.setFilteredLocations(new Set(filteredLocations.map((l) => l.id)));
  }, [filteredLocations]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.setCurrentsVisible(showCurrents);
  }, [showCurrents]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.setAutoRotate(autoRotate);
  }, [autoRotate]);

  const handleSelectLocation = (loc: OceanLocation) => {
    setSelectedLocation(loc);
    setLiveConditions(null);
    setLiveStatus('idle');
    setLiveError(null);
    engineRef.current?.setSelectedLocation(loc.id);
    engineRef.current?.flyToCoordinates(loc.coordinates.lat, loc.coordinates.lng, 3.15);
  };

  const handleSelectBasin = (basinId: OceanBasinId | 'all') => {
    setOceanFilter(basinId);
    if (basinId !== 'all') {
      engineRef.current?.flyToOcean(basinId);
    } else {
      engineRef.current?.resetView();
    }
  };

  const handleFetchLiveTelemetry = async () => {
    setLiveStatus('loading');
    setLiveError(null);
    const res = await fetchLiveMarineConditions(
      selectedLocation.coordinates.lat,
      selectedLocation.coordinates.lng,
    );
    if (res.ok) {
      setLiveConditions(res.data);
      setLiveStatus('idle');
    } else {
      setLiveError(res.error);
      setLiveStatus('error');
    }
  };

  const isSaved = collection.locationIds.includes(selectedLocation.id);
  const activeBiome = BIOMES[selectedLocation.biomeId];
  const activeBasin = OCEAN_BASINS.find((b) => b.id === selectedLocation.oceanId);

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17]">
      {/* Hero & Interactive Global 3D Globe Stage */}
      <section className="relative border-b border-slate-800/80">
        <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-8 sm:px-6 lg:px-8">
          {/* Concise Hero Header */}
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
                Global Ocean Exploration Hub
              </p>
              <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl [text-wrap:balance]">
                Navigate Earth’s interconnected ocean basins and descend into living ecosystems
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  descendIntoBiome(
                    selectedLocation.biomeId,
                    activeBiome.defaultDepthM,
                    selectedLocation.id,
                  )
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Descend into {activeBiome.name}</span>
              </button>
            </div>
          </div>

          {/* 3D Globe + Selected Location Dossier Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* 3D Globe Viewport (7 cols) */}
            <div className="relative min-h-[430px] overflow-hidden rounded-xl border border-slate-800 bg-[#050B14] sm:min-h-[540px] lg:col-span-7">
              {webglSupport.supported ? (
                <div
                  ref={canvasMountRef}
                  className="h-full min-h-[430px] w-full sm:min-h-[540px]"
                  aria-label="Interactive 3D Earth Ocean Globe"
                />
              ) : (
                <div className="flex h-full min-h-[430px] flex-col items-center justify-center p-8 text-center">
                  <Globe2 className="h-12 w-12 text-teal-400" aria-hidden="true" />
                  <h2 className="mt-3 text-lg font-semibold text-slate-100">
                    2D Geographic Mode Active
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-slate-400">
                    WebGL is unavailable in this browser context. Use the basin filters and location cards below to inspect every ecosystem and launch dives.
                  </p>
                </div>
              )}

              {/* Hover Tooltip (no backdrop-blur over WebGL) */}
              {hoverInfo && (
                <div
                  className="pointer-events-none fixed z-30 hidden rounded-lg border border-slate-700 bg-[#060D17]/95 px-3 py-2 text-xs text-slate-100 shadow-lg sm:block"
                  style={{ left: hoverInfo.x + 14, top: hoverInfo.y - 12 }}
                >
                  <p className="font-semibold">{hoverInfo.loc.name}</p>
                  <p className="text-slate-400">
                    {BIOMES[hoverInfo.loc.biomeId].name} · {hoverInfo.loc.depthRangeM[0]}–{hoverInfo.loc.depthRangeM[1].toLocaleString()} m
                  </p>
                </div>
              )}

              {/* Collapsible Bottom Control Dock over Globe */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setDockOpen((p) => !p)}
                  className="pointer-events-auto mb-1.5 rounded-t-md border border-b-0 border-slate-700/80 bg-[#060D17]/92 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  {dockOpen ? '▾ Hide Globe Controls' : '▴ Show Globe Controls'}
                </button>

                {dockOpen && (
                  <div className="pointer-events-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-[#060D17]/92 px-3 py-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {(['all', 'pacific', 'atlantic', 'indian', 'southern', 'arctic'] as const).map(
                        (id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleSelectBasin(id)}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                              oceanFilter === id
                                ? 'bg-teal-400/20 text-teal-300'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            {id === 'all' ? 'All Oceans' : id}
                          </button>
                        ),
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowCurrents((v) => !v)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                          showCurrents
                            ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        Currents
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutoRotate((v) => !v)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                          autoRotate
                            ? 'border-teal-500/40 bg-teal-500/15 text-teal-300'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        Spin
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.resetView()}
                        aria-label="Reset globe view"
                        className="rounded-md border border-slate-700 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Selected Location Scientific Dossier (5 cols) */}
            <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B1524] p-6 lg:col-span-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="capitalize text-teal-300">{activeBasin?.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedLocation.region}</span>
                    </div>
                    <h2 className="mt-1.5 text-2xl font-bold text-slate-50">
                      {selectedLocation.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLocationBookmark(selectedLocation.id)}
                    aria-label={isSaved ? 'Remove location bookmark' : 'Save location to field log'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isSaved
                        ? 'border-teal-400/50 bg-teal-400/15 text-teal-300'
                        : 'border-slate-700 bg-[#101D30] text-slate-300 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {/* Unboxed Tabular Coordinate & Depth Telemetry Grid */}
                <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-slate-800/80 py-4 text-xs">
                  <div>
                    <dt className="text-slate-400">Coordinates</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-100 tabular-nums">
                      {selectedLocation.coordinates.lat.toFixed(2)}°, {selectedLocation.coordinates.lng.toFixed(2)}°
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Depth Range</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-100 tabular-nums">
                      {selectedLocation.depthRangeM[0]} – {selectedLocation.depthRangeM[1].toLocaleString()} m
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Typical Temp / Salinity</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-100 tabular-nums">
                      {selectedLocation.typicalTempC[0]}–{selectedLocation.typicalTempC[1]} °C · {selectedLocation.salinityPsu} PSU
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Primary Biome</dt>
                    <dd className="mt-1 text-sm font-medium text-teal-300">
                      {activeBiome.name}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {selectedLocation.summary}
                </p>

                <div className="mt-4">
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Ecosystem & Geology
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {selectedLocation.ecosystemNotes}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Feature: {selectedLocation.geologicalFeature}
                  </p>
                </div>

                {/* Live Surface Forecast Check (Open-Meteo Marine API) */}
                <div className="mt-5 rounded-lg border border-slate-800 bg-[#08101C] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                      <Waves className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      <span>Surface Marine Conditions (Public Model API)</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFetchLiveTelemetry}
                      disabled={liveStatus === 'loading'}
                      className="rounded-md border border-slate-700 bg-[#101D30] px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-400/50 disabled:opacity-50"
                    >
                      {liveStatus === 'loading' ? 'Querying...' : 'Fetch Live Model'}
                    </button>
                  </div>

                  {liveConditions && (
                    <div className="mt-2.5 space-y-1 text-xs text-slate-300">
                      <div className="flex flex-wrap gap-4 font-mono tabular-nums">
                        <span>
                          SST: {liveConditions.seaSurfaceTempC !== null ? `${liveConditions.seaSurfaceTempC} °C` : 'N/A'}
                        </span>
                        <span>
                          Wave Height: {liveConditions.waveHeightM !== null ? `${liveConditions.waveHeightM} m` : 'N/A'}
                        </span>
                        <span>
                          Period: {liveConditions.wavePeriodS !== null ? `${liveConditions.wavePeriodS} s` : 'N/A'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Source: {liveConditions.sourceName} · {liveConditions.limitations}
                      </p>
                    </div>
                  )}
                  {liveStatus === 'error' && liveError && (
                    <p className="mt-2 text-xs text-orange-400">{liveError}</p>
                  )}
                  {!liveConditions && liveStatus === 'idle' && (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      On-demand query to Open-Meteo Marine API for current coordinates.
                    </p>
                  )}
                </div>

                {/* Featured Species & Expeditions */}
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Key Species
                    </h3>
                    <div className="mt-1.5 flex flex-col gap-1">
                      {selectedLocation.featuredSpeciesIds.slice(0, 3).map((sid) => {
                        const sp = SPECIES_DATA.find((s) => s.id === sid);
                        if (!sp) return null;
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => openSpeciesDetail(sid)}
                            className="text-left text-xs font-medium text-slate-200 underline decoration-slate-700 underline-offset-4 hover:text-teal-300"
                          >
                            {sp.commonName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Linked Expeditions
                    </h3>
                    <div className="mt-1.5 flex flex-col gap-1">
                      {selectedLocation.relatedExpeditionIds.map((eid) => {
                        const exp = EXPEDITIONS_DATA.find((e) => e.id === eid);
                        if (!exp) return (
                          <span key={eid} className="text-xs text-slate-500">
                            Regional survey archive
                          </span>
                        );
                        return (
                          <button
                            key={eid}
                            type="button"
                            onClick={() => openExpeditionDetail(eid)}
                            className="text-left text-xs font-medium text-slate-200 underline decoration-slate-700 underline-offset-4 hover:text-teal-300"
                          >
                            {exp.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <a
                  href={selectedLocation.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-400 hover:text-teal-300"
                >
                  Source: {selectedLocation.sourceName} ↗
                </a>
                <button
                  type="button"
                  onClick={() =>
                    descendIntoBiome(
                      selectedLocation.biomeId,
                      activeBiome.defaultDepthM,
                      selectedLocation.id,
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enter Underwater Mode</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Accessible Global Regions & Locations Directory */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-50">
              Marine Regions & Reference Sites
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Filter verified geographic ecosystems by ocean basin, biome, or region name.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter locations..."
              aria-label="Filter marine locations"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#0B1524] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
            />
            <select
              value={biomeFilter}
              onChange={(e) => setBiomeFilter(e.target.value as BiomeId | 'all')}
              aria-label="Filter by biome"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#0B1524] px-3 py-2 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
            >
              <option value="all">All Biomes</option>
              {Object.values(BIOMES).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              value={qualityTier}
              onChange={(e) => setQualityTier(e.target.value as QualityTier)}
              aria-label="3D rendering quality tier"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#0B1524] px-3 py-2 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
            >
              {Object.values(QUALITY_PRESETS).map((p) => (
                <option key={p.tier} value={p.tier}>
                  3D Quality: {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredLocations.map((loc) => {
            const active = loc.id === selectedLocation.id;
            return (
              <div
                key={loc.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  active
                    ? 'border-teal-400/60 bg-[#101D30]'
                    : 'border-slate-800 bg-[#0B1524] hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="capitalize text-teal-300">{loc.oceanId} Ocean</span>
                    <span aria-hidden="true">·</span>
                    <span>{BIOMES[loc.biomeId].name}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-slate-100">
                    {loc.name}
                  </h3>
                  <p className="mt-1 text-xs font-mono text-slate-400 tabular-nums">
                    {loc.coordinates.lat.toFixed(2)}°, {loc.coordinates.lng.toFixed(2)}° · {loc.depthRangeM[0]}–{loc.depthRangeM[1].toLocaleString()} m
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {loc.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => handleSelectLocation(loc)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-teal-300"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Focus on Globe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => descendIntoBiome(loc.biomeId, BIOMES[loc.biomeId].defaultDepthM, loc.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-teal-200"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dive Biome</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Five Planetary Ocean Basins Reference Strip */}
        <div className="mt-12 border-t border-slate-800/80 pt-10">
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-50">Five Planetary Ocean Divisions</h2>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {OCEAN_BASINS.map((basin) => (
              <button
                key={basin.id}
                type="button"
                onClick={() => handleSelectBasin(basin.id)}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B1524] p-4 text-left transition-colors hover:border-sky-400/50 hover:bg-[#101D30]"
              >
                <div>
                  <h3 className="font-semibold text-slate-100">{basin.name}</h3>
                  <p className="mt-1 font-mono text-xs text-sky-300 tabular-nums">
                    Mean {basin.averageDepthM.toLocaleString()} m · Max {basin.maxDepthM.toLocaleString()} m
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {basin.summary}
                  </p>
                </div>
                <p className="mt-3 text-[11px] text-slate-500">
                  Deepest: {basin.maxDepthFeature}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
