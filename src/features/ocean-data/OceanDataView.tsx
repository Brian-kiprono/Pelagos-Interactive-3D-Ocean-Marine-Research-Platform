import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Compass, Database, ExternalLink, Waves } from 'lucide-react';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import {
  BATHYMETRIC_LANDMARKS,
  DEMO_CLIMATE_TREND,
  OCEAN_DATASETS_META,
  REFERENCE_DEPTH_PROFILE,
} from '@/src/data/oceanDataSets';
import { computeUnderwaterOptics } from '@/src/scene/core/depthPhysics';
import {
  fetchLiveMarineConditions,
  type LiveMarineConditions,
} from '@/src/services/api/scientificApis';
import type { BiomeId } from '@/src/types/ocean';

export const OceanDataView: React.FC = () => {
  const { descendIntoBiome } = usePlatform();
  const [bathymetryDepth, setBathymetryDepth] = useState<number>(250);
  const [stationId, setStationId] = useState<string>(OCEAN_LOCATIONS[0].id);
  const [liveTelemetry, setLiveTelemetry] = useState<LiveMarineConditions | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const optics = useMemo(
    () =>
      computeUnderwaterOptics(
        bathymetryDepth,
        bathymetryDepth >= 1000 ? 'deep-sea' : bathymetryDepth <= 40 ? 'coral-reef' : 'open-ocean',
      ),
    [bathymetryDepth],
  );

  const selectedStation = useMemo(
    () => OCEAN_LOCATIONS.find((l) => l.id === stationId) ?? OCEAN_LOCATIONS[0],
    [stationId],
  );

  const handleFetchStation = async () => {
    setLoadingLive(true);
    setLiveError(null);
    const res = await fetchLiveMarineConditions(
      selectedStation.coordinates.lat,
      selectedStation.coordinates.lng,
    );
    setLoadingLive(false);
    if (res.ok) {
      setLiveTelemetry(res.data);
    } else {
      setLiveError(res.error);
    }
  };

  const suggestedBiome: BiomeId =
    bathymetryDepth >= 1000
      ? 'deep-sea'
      : bathymetryDepth <= 35
        ? 'coral-reef'
        : 'open-ocean';

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
            Ocean Data & Bathymetry Center
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl [text-wrap:balance]">
            Oceanographic Profiles, Spectral Optics & Seafloor Topography
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Every visualization discloses its data source, physical units, limitations, and whether values represent verified compilations, educational baselines, or live public forecast models.
          </p>
        </div>

        {/* Interactive Ocean Depth & Bathymetry Scale */}
        <section className="mt-8 rounded-xl border border-slate-800 bg-[#0B1524] p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-xl font-bold text-slate-50">
                Interactive Bathymetric Depth Column (0 – 10,935 m)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Scrub across ocean zones from sunlit continental shelves to Challenger Deep.
              </p>
            </div>
            <button
              type="button"
              onClick={() => descendIntoBiome(suggestedBiome, Math.min(4000, Math.max(4, bathymetryDepth)))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Dive Simulated Zone ({Math.min(4000, Math.max(4, bathymetryDepth))} m)</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Cross-Section SVG Profile */}
            <div className="rounded-xl border border-slate-800 bg-[#050B14] p-4 lg:col-span-7">
              <svg
                viewBox="0 0 640 260"
                className="w-full h-auto"
                role="img"
                aria-label="Ocean bathymetric cross-section from continental shelf to hadal trench"
              >
                <defs>
                  <linearGradient id="oceanDepthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0E7490" stopOpacity="0.45" />
                    <stop offset="30%" stopColor="#082F49" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#020617" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <rect width="640" height="260" fill="url(#oceanDepthGrad)" />
                {/* Water Zone Lines */}
                <line x1="0" y1="30" x2="640" y2="30" stroke="#38BDF8" strokeOpacity="0.35" strokeDasharray="4 4" />
                <text x="12" y="24" fontSize="10" fill="#7DD3FC">200 m · Mesopelagic Boundary</text>
                <line x1="0" y1="80" x2="640" y2="80" stroke="#38BDF8" strokeOpacity="0.25" strokeDasharray="4 4" />
                <text x="12" y="74" fontSize="10" fill="#94A3B8">1,000 m · Bathypelagic (Aphotic)</text>
                <line x1="0" y1="150" x2="640" y2="150" stroke="#38BDF8" strokeOpacity="0.2" strokeDasharray="4 4" />
                <text x="12" y="144" fontSize="10" fill="#64748B">4,000 m · Abyssal Plain</text>

                {/* Seafloor Topography Path */}
                <path
                  d="M0 24 L90 28 L155 125 L235 155 L295 108 L350 155 L445 156 L505 245 L555 245 L595 160 L640 155 L640 260 L0 260 Z"
                  fill="#1E293B"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text x="20" y="50" fontSize="10" fill="#CBD5E1">Shelf</text>
                <text x="268" y="99" fontSize="10" fill="#CBD5E1">Seamount / Ridge</text>
                <text x="370" y="175" fontSize="10" fill="#94A3B8">Abyssal Plain</text>
                <text x="478" y="236" fontSize="10" fill="#2DD4BF">Hadal Trench (10,935 m)</text>

                {/* Dynamic Selected Depth Line */}
                {(() => {
                  const yPos = 10 + (bathymetryDepth / 10935) * 235;
                  return (
                    <g>
                      <line x1="0" y1={yPos} x2="640" y2={yPos} stroke="#2DD4BF" strokeWidth="1.8" />
                      <circle cx="530" cy={yPos} r="4.5" fill="#2DD4BF" />
                    </g>
                  );
                })()}
              </svg>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <label className="flex flex-1 items-center gap-3 text-xs text-slate-300">
                  <span className="whitespace-nowrap font-medium">Target Depth:</span>
                  <input
                    type="range"
                    min={0}
                    max={10935}
                    step={5}
                    value={bathymetryDepth}
                    onChange={(e) => setBathymetryDepth(Number(e.target.value))}
                    aria-label="Select ocean depth in meters"
                    className="w-full accent-teal-400"
                  />
                </label>
                <span className="font-mono text-sm font-bold text-teal-300 tabular-nums">
                  {bathymetryDepth.toLocaleString()} m
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {[14, 130, 250, 975, 2500, 5200, 10935].map((presetD) => (
                  <button
                    key={presetD}
                    type="button"
                    onClick={() => setBathymetryDepth(presetD)}
                    className="rounded border border-slate-800 bg-[#0B1524] px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-teal-400/50 hover:text-white"
                  >
                    {presetD.toLocaleString()} m
                  </button>
                ))}
              </div>
            </div>

            {/* Live Computed Optical & Hydrostatic Readout */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
              <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-800 bg-[#08101C] p-5 text-xs">
                <div>
                  <dt className="text-slate-400">Ocean Zone</dt>
                  <dd className="mt-1 text-sm font-semibold text-teal-300">
                    {bathymetryDepth >= 6000
                      ? 'Hadalpelagic (Trench)'
                      : bathymetryDepth >= 4000
                        ? 'Abyssopelagic'
                        : optics.zoneLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Hydrostatic Pressure</dt>
                  <dd className="mt-1 font-mono text-base font-bold text-slate-50 tabular-nums">
                    {optics.pressureAtm.toLocaleString()} atm ({(optics.pressureAtm * 0.1013).toFixed(1)} MPa)
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Red Light (650 nm)</dt>
                  <dd className="mt-1 font-mono text-sm text-orange-300 tabular-nums">
                    {(optics.redTransmittance * 100).toFixed(2)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Blue Light (475 nm)</dt>
                  <dd className="mt-1 font-mono text-sm text-sky-300 tabular-nums">
                    {(optics.blueTransmittance * 100).toFixed(2)}%
                  </dd>
                </div>
              </dl>

              {/* Landmark Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#08101C]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Bathymetric Feature</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 text-right font-medium">Depth</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {BATHYMETRIC_LANDMARKS.map((lm) => (
                      <tr
                        key={lm.name}
                        onClick={() => setBathymetryDepth(lm.depthM)}
                        className="cursor-pointer transition-colors hover:bg-[#101D30]"
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-200">{lm.name}</td>
                        <td className="px-4 py-2.5 text-slate-400">{lm.type}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-teal-300 tabular-nums">
                          {lm.depthM.toLocaleString()} m
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Live Public Marine API Telemetry Panel */}
        <section className="mt-8 rounded-xl border border-slate-800 bg-[#0B1524] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs text-sky-300">
                <Waves className="h-4 w-4" aria-hidden="true" />
                <span>Live Public Marine Forecast Model (Open-Meteo Marine API)</span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-50">
                Real-Time Surface Sea Conditions by Research Location
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                aria-label="Select research location for live marine telemetry"
                className="min-h-[40px] rounded-lg border border-slate-700 bg-[#08101C] px-3 text-sm text-slate-100"
              >
                {OCEAN_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleFetchStation}
                disabled={loadingLive}
                className="min-h-[40px] rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
              >
                {loadingLive ? 'Fetching...' : 'Query Surface Telemetry'}
              </button>
            </div>
          </div>

          {liveTelemetry && (
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                <p className="text-xs text-slate-400">Coordinates</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-100 tabular-nums">
                  {liveTelemetry.latitude.toFixed(2)}°, {liveTelemetry.longitude.toFixed(2)}°
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                <p className="text-xs text-slate-400">Sea Surface Temp</p>
                <p className="mt-1 font-mono text-lg font-bold text-teal-300 tabular-nums">
                  {liveTelemetry.seaSurfaceTempC !== null
                    ? `${liveTelemetry.seaSurfaceTempC.toFixed(1)} °C`
                    : 'Masked / Ice'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                <p className="text-xs text-slate-400">Significant Wave Height</p>
                <p className="mt-1 font-mono text-lg font-bold text-sky-300 tabular-nums">
                  {liveTelemetry.waveHeightM !== null
                    ? `${liveTelemetry.waveHeightM.toFixed(2)} m`
                    : 'N/A'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                <p className="text-xs text-slate-400">Peak Wave Period</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-100 tabular-nums">
                  {liveTelemetry.wavePeriodS !== null
                    ? `${liveTelemetry.wavePeriodS.toFixed(1)} s`
                    : 'N/A'}
                </p>
              </div>
              <p className="sm:col-span-4 text-xs text-slate-400">
                Source: {liveTelemetry.sourceName} · Timestamp: {liveTelemetry.observedAt} ·{' '}
                {liveTelemetry.limitations}
              </p>
            </div>
          )}

          {liveError && (
            <p className="mt-4 text-xs text-orange-400">{liveError}</p>
          )}
        </section>

        {/* Two Scientific Recharts Visualizations */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1: Depth Attenuation & Thermocline */}
          <section className="rounded-xl border border-slate-800 bg-[#0B1524] p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-teal-300">
                  Educational Synthesis Baseline
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-50">
                  {OCEAN_DATASETS_META.depthProfile.title}
                </h2>
              </div>
              <Activity className="h-5 w-5 text-teal-400 shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={REFERENCE_DEPTH_PROFILE}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis
                    dataKey="depthM"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickFormatter={(v) => `${v}m`}
                  />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#060D17',
                      borderColor: '#334155',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="blueLightPct"
                    name="Blue 475nm (%)"
                    stroke="#38BDF8"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="redLightPct"
                    name="Red 650nm (%)"
                    stroke="#F97316"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temperatureC"
                    name="Temperature (°C)"
                    stroke="#2DD4BF"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <dl className="mt-4 space-y-1 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
              <div className="flex justify-between gap-4">
                <dt>Source:</dt>
                <dd className="text-right text-slate-300">
                  {OCEAN_DATASETS_META.depthProfile.source}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Limitations:</dt>
                <dd className="text-right text-slate-400">
                  {OCEAN_DATASETS_META.depthProfile.limitations}
                </dd>
              </div>
            </dl>
          </section>

          {/* Chart 2: Clearly Labeled Demonstration Climate Reference */}
          <section className="rounded-xl border border-slate-800 bg-[#0B1524] p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-amber-300">
                  Illustrative Demonstration Dataset (Not Live Measurements)
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-50">
                  {OCEAN_DATASETS_META.sstAnomaly.title}
                </h2>
              </div>
              <Database className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={DEMO_CLIMATE_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} />
                  <YAxis yAxisId="left" domain={[22.8, 24.0]} stroke="#F97316" fontSize={11} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[8.05, 8.08]}
                    stroke="#38BDF8"
                    fontSize={11}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#060D17',
                      borderColor: '#334155',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="meanSstC"
                    name="Ref SST (°C, Demo)"
                    stroke="#F97316"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="surfacePh"
                    name="Ref Surface pH (Demo)"
                    stroke="#38BDF8"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <dl className="mt-4 space-y-1 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
              <div className="flex justify-between gap-4">
                <dt>Reference Inspiration:</dt>
                <dd className="text-right text-slate-300">
                  <a
                    href={OCEAN_DATASETS_META.sstAnomaly.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                  >
                    <span>BIOS BATS Time-Series</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Data Notice:</dt>
                <dd className="text-right text-slate-400">
                  {OCEAN_DATASETS_META.sstAnomaly.limitations}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </main>
  );
};
