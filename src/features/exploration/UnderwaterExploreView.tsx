import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { QUALITY_PRESETS, type QualityTier } from '@/src/app/config/brand.config';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { BIOMES, OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { computeUnderwaterOptics, type UnderwaterOpticsState } from '@/src/scene/core/depthPhysics';
import { detectWebGLSupport } from '@/src/scene/core/rendererFactory';
import {
  UnderwaterEngine,
  type UnderwaterInspectEvent,
} from '@/src/scene/underwater/UnderwaterEngine';
import type { BiomeId } from '@/src/types/ocean';
import { audioEngine } from '@/src/utils/audioEngine';

const BIOME_LIST = Object.values(BIOMES);

export const UnderwaterExploreView: React.FC = () => {
  const {
    selectedBiome,
    selectedDepthM,
    selectedLocationId,
    descendIntoBiome,
    openSpeciesDetail,
    qualityTier,
    setQualityTier,
    recordDive,
  } = usePlatform();

  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<UnderwaterEngine | null>(null);
  const webglSupport = useMemo(() => detectWebGLSupport(), []);

  const [depthM, setDepthM] = useState<number>(selectedDepthM);
  const [optics, setOptics] = useState<UnderwaterOpticsState>(() =>
    computeUnderwaterOptics(selectedDepthM, selectedBiome),
  );
  const [dockOpen, setDockOpen] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [inspected, setInspected] = useState<UnderwaterInspectEvent | null>(null);
  const [audioActive, setAudioActive] = useState<boolean>(() => audioEngine.getActiveState());
  const [audioVolume, setAudioVolume] = useState<number>(() => audioEngine.getVolume());

  const activeBiome = BIOMES[selectedBiome];
  const activeLocation = OCEAN_LOCATIONS.find((l) => l.id === selectedLocationId);

  useEffect(() => {
    setDepthM(selectedDepthM);
  }, [selectedDepthM, selectedBiome]);

  useEffect(() => {
    if (!webglSupport.supported || !mountRef.current) return;
    const engine = new UnderwaterEngine(
      mountRef.current,
      selectedBiome,
      depthM,
      qualityTier,
      {
        onOpticsChange: (next) => setOptics(next),
        onInspect: (item) => {
          setInspected(item);
          audioEngine.playDiscoveryPing();
        },
      },
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [webglSupport.supported, qualityTier]);

  // Switch biome seamlessly inside existing WebGL context
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setBiome(selectedBiome, selectedDepthM);
      recordDive(
        selectedBiome,
        activeLocation?.name || BIOMES[selectedBiome].name,
        selectedDepthM,
      );
    }
  }, [selectedBiome]);

  // Update depth optics & audio filter
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setDepth(depthM);
    } else {
      setOptics(computeUnderwaterOptics(depthM, selectedBiome));
    }
    audioEngine.updateDepthHz(depthM);
  }, [depthM, selectedBiome]);

  // Keyboard H shortcut to toggle cinema/zen mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(document.activeElement instanceof HTMLInputElement)
      ) {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleToggleAudio = async () => {
    const active = await audioEngine.toggle();
    setAudioActive(active);
    audioEngine.updateDepthHz(depthM);
  };

  const handleVolumeChange = (val: number) => {
    setAudioVolume(val);
    audioEngine.setVolume(val);
  };

  const handleTouchHold = (
    fwd: number,
    str: number,
    vert: number,
  ) => {
    engineRef.current?.setMoveInput(fwd, str, vert);
  };

  const handleTouchRelease = () => {
    engineRef.current?.setMoveInput(0, 0, 0);
  };

  const biomeSpecies = useMemo(
    () => SPECIES_DATA.filter((s) => s.biomeIds.includes(selectedBiome)),
    [selectedBiome],
  );

  return (
    <main id="main-content" className="min-h-screen bg-[#040A13]">
      {/* Full-Viewport 3D Underwater Stage */}
      <section className="relative h-[calc(100vh-56px)] min-h-[540px] w-full overflow-hidden">
        {webglSupport.supported ? (
          <div
            ref={mountRef}
            className="h-full w-full"
            aria-label={`3D underwater simulation of ${activeBiome.name}`}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#072440] to-[#030A14] p-8 text-center">
            <h1 className="text-2xl font-bold text-slate-50">{activeBiome.name}</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-300">{activeBiome.summary}</p>
            <p className="mt-4 text-xs text-slate-400">
              WebGL is unavailable on this device. Full depth physics and species lists remain accessible below.
            </p>
          </div>
        )}

        {/* Top-Left Compact Depth & Spectral Attenuation Telemetry (no backdrop-blur over WebGL) */}
        <div className="pointer-events-auto absolute top-4 left-4 z-20 max-w-xs rounded-xl border border-slate-700/70 bg-[#060D17]/90 px-4 py-3 sm:max-w-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-wider text-teal-300 uppercase">
                {activeBiome.name}
              </p>
              <h1 className="mt-0.5 text-base font-bold text-slate-50">
                {optics.zoneLabel}
              </h1>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-lg font-bold text-slate-50">{depthM.toLocaleString()} m</p>
              <p className="text-[11px] text-slate-400">{optics.pressureAtm} atm</p>
            </div>
          </div>

          {/* Spectral Wavelength Absorption Bars */}
          <div className="mt-3 space-y-1.5 text-[11px] font-mono text-slate-300 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="w-16 text-slate-400">Red 650nm</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-orange-500"
                  style={{ width: `${Math.round(optics.redTransmittance * 100)}%` }}
                />
              </div>
              <span className="w-9 text-right">
                {Math.round(optics.redTransmittance * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-slate-400">Blue 475nm</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-sky-400"
                  style={{ width: `${Math.round(optics.blueTransmittance * 100)}%` }}
                />
              </div>
              <span className="w-9 text-right">
                {Math.round(optics.blueTransmittance * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right Compact Utility Buttons (Help + Audio) */}
        <div className="pointer-events-auto absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioActive ? 'Mute underwater hydrophone audio' : 'Enable underwater hydrophone audio'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              audioActive
                ? 'border-teal-400/60 bg-teal-400/15 text-teal-200'
                : 'border-slate-700/80 bg-[#060D17]/90 text-slate-300 hover:text-white'
            }`}
          >
            {audioActive ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{audioActive ? 'Hydrophone On' : 'Audio Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            aria-label="Toggle exploration controls guide"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#060D17]/90 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Controls</span>
          </button>
        </div>

        {/* Controls Help Modal Popover */}
        {showHelp && (
          <div className="pointer-events-auto absolute top-16 right-4 z-30 w-72 rounded-xl border border-slate-700 bg-[#060D17]/95 p-4 text-xs text-slate-300 shadow-xl">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-100">Underwater Navigation</p>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Close controls guide"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-slate-300">
              <li>Drag mouse / touch: Rotate camera view</li>
              <li>W / A / S / D or Arrows: Swim horizontally</li>
              <li>Space / Shift (or Depth slider): Ascend / Descend</li>
              <li>Click any marine animal or teal sensor buoy: Inspect dossier</li>
              <li>H key: Collapse / expand bottom control dock</li>
            </ul>
          </div>
        )}

        {/* Inspected Creature or POI Popover */}
        {inspected && (
          <div className="pointer-events-auto absolute top-44 left-4 z-20 w-80 rounded-xl border border-teal-500/40 bg-[#060D17]/95 p-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium text-teal-300 uppercase">
                  {inspected.kind === 'species' ? 'Marine Observation' : 'Scientific Sensor'}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-slate-50">{inspected.title}</h2>
                <p className="text-xs text-slate-400">{inspected.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspected(null)}
                aria-label="Close inspection panel"
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{inspected.summary}</p>
            {inspected.kind === 'species' && (
              <button
                type="button"
                onClick={() => openSpeciesDetail(inspected.id)}
                className="mt-3 w-full rounded-lg bg-teal-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
              >
                Open Full Species Dossier
              </button>
            )}
          </div>
        )}

        {/* Mobile Touch Swim Controls (hidden on desktop md+) */}
        <div className="pointer-events-auto absolute right-4 bottom-24 z-20 flex flex-col items-center gap-1 md:hidden">
          <button
            type="button"
            onPointerDown={() => handleTouchHold(1, 0, 0)}
            onPointerUp={handleTouchRelease}
            onPointerLeave={handleTouchRelease}
            aria-label="Swim forward"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-[#060D17]/90 text-slate-200 active:bg-teal-500/30"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onPointerDown={() => handleTouchHold(0, -1, 0)}
              onPointerUp={handleTouchRelease}
              onPointerLeave={handleTouchRelease}
              aria-label="Swim left"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-[#060D17]/90 text-slate-200 active:bg-teal-500/30"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onPointerDown={() => handleTouchHold(-1, 0, 0)}
              onPointerUp={handleTouchRelease}
              onPointerLeave={handleTouchRelease}
              aria-label="Swim backward"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-[#060D17]/90 text-slate-200 active:bg-teal-500/30"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <button
              type="button"
              onPointerDown={() => handleTouchHold(0, 1, 0)}
              onPointerUp={handleTouchRelease}
              onPointerLeave={handleTouchRelease}
              aria-label="Swim right"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-[#060D17]/90 text-slate-200 active:bg-teal-500/30"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((p) => !p)}
            className="pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-t-md border border-b-0 border-slate-700/80 bg-[#060D17]/92 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            <span>{dockOpen ? 'Hide Controls (H)' : 'Show Controls (H)'}</span>
          </button>

          {dockOpen && (
            <div className="pointer-events-auto w-full max-w-[940px] rounded-xl border border-slate-700/80 bg-[#060D17]/94 p-3 shadow-2xl">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Biome Switcher */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
                  {BIOME_LIST.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => descendIntoBiome(b.id as BiomeId, b.defaultDepthM)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        selectedBiome === b.id
                          ? 'bg-teal-400 text-slate-950 font-semibold'
                          : 'bg-[#101D30] text-slate-300 hover:text-white'
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>

                {/* Depth Scrubber + Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="whitespace-nowrap">Depth:</span>
                    <input
                      type="range"
                      min={activeBiome.minDepthM}
                      max={activeBiome.maxDepthM}
                      value={depthM}
                      onChange={(e) => setDepthM(Number(e.target.value))}
                      aria-label="Adjust underwater depth in meters"
                      className="w-28 accent-teal-400 sm:w-36"
                    />
                    <span className="w-14 font-mono text-xs text-teal-300 tabular-nums">
                      {depthM} m
                    </span>
                  </label>

                  {audioActive && (
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioVolume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      aria-label="Hydrophone volume"
                      className="w-16 accent-sky-400"
                    />
                  )}

                  <select
                    value={qualityTier}
                    onChange={(e) => setQualityTier(e.target.value as QualityTier)}
                    aria-label="3D performance quality"
                    className="rounded-md border border-slate-700 bg-[#101D30] px-2 py-1.5 text-xs text-slate-200"
                  >
                    {Object.values(QUALITY_PRESETS).map((p) => (
                      <option key={p.tier} value={p.tier}>
                        {p.tier}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setDepthM(activeBiome.minDepthM);
                      engineRef.current?.resetCamera();
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#101D30] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/50 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Surface</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Accessible HTML Ecosystem Context & Species Inventory Below Canvas */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-xl font-bold text-slate-50">
              {activeBiome.name} — Optical & Ecological Profile
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {activeBiome.summary}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {activeBiome.lightingPhysics}
            </p>
            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-800 pt-4 text-xs">
              <div>
                <dt className="text-slate-400">Typical Depth</dt>
                <dd className="mt-1 font-mono text-sm text-slate-100 tabular-nums">
                  {activeBiome.minDepthM}–{activeBiome.maxDepthM.toLocaleString()} m
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Ambient Temperature</dt>
                <dd className="mt-1 font-mono text-sm text-slate-100 tabular-nums">
                  {activeBiome.ambientTempC}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Optical Visibility</dt>
                <dd className="mt-1 font-mono text-sm text-slate-100">
                  {activeBiome.visibilityM}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-xl font-bold text-slate-50">
              Species Observed in This Biome
            </h2>
            <div className="mt-4 divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#0B1524]">
              {biomeSpecies.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => openSpeciesDetail(sp.id)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#101D30]"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{sp.commonName}</p>
                    <p className="text-xs italic text-slate-400">
                      {sp.scientificName} · {sp.depthRangeM[0]}–{sp.depthRangeM[1]} m
                    </p>
                  </div>
                  <span className="text-xs font-medium text-teal-300">Inspect →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
