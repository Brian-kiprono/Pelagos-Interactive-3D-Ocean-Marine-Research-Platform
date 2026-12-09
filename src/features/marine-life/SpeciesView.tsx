import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Compass,
  Database,
  Layers,
  Search,
} from 'lucide-react';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { BIOMES } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { detectWebGLSupport } from '@/src/scene/core/rendererFactory';
import { SpeciesViewerEngine } from '@/src/scene/species/SpeciesViewerEngine';
import {
  fetchGbifTaxonVerification,
  fetchObisSpeciesSummary,
  type GbifSummary,
  type ObisSummary,
} from '@/src/services/api/scientificApis';
import type {
  BiomeId,
  ConservationStatus,
  MarineSpecies,
  OceanBasinId,
  SpeciesGroup,
} from '@/src/types/ocean';
import { SpeciesIllustration } from '@/src/components/ui/SpeciesIllustration';

const GROUPS: Array<SpeciesGroup | 'All'> = [
  'All',
  'Sharks',
  'Whales',
  'Dolphins',
  'Rays',
  'Sea Turtles',
  'Jellyfish',
  'Cephalopods',
  'Reef Fish',
  'Deep-Sea Fish',
  'Corals & Crustaceans',
];

const CONSERVATION_COLORS: Record<ConservationStatus, string> = {
  'Least Concern': 'text-teal-300',
  'Near Threatened': 'text-sky-300',
  Vulnerable: 'text-amber-300',
  Endangered: 'text-orange-400',
  'Critically Endangered': 'text-rose-400',
  'Data Deficient': 'text-slate-400',
};

export const SpeciesView: React.FC = () => {
  const {
    focusedSpeciesId,
    openSpeciesDetail,
    descendIntoBiome,
    qualityTier,
    collection,
    toggleSpeciesBookmark,
  } = usePlatform();

  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<SpeciesGroup | 'All'>('All');
  const [oceanFilter, setOceanFilter] = useState<OceanBasinId | 'all'>('all');
  const [biomeFilter, setBiomeFilter] = useState<BiomeId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ConservationStatus | 'all'>('all');

  const selectedSpecies = useMemo<MarineSpecies | null>(() => {
    if (!focusedSpeciesId) return null;
    return SPECIES_DATA.find((s) => s.id === focusedSpeciesId) ?? null;
  }, [focusedSpeciesId]);

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPECIES_DATA.filter((sp) => {
      if (groupFilter !== 'All' && sp.group !== groupFilter) return false;
      if (oceanFilter !== 'all' && !sp.oceans.includes(oceanFilter)) return false;
      if (biomeFilter !== 'all' && !sp.biomeIds.includes(biomeFilter)) return false;
      if (statusFilter !== 'all' && sp.conservationStatus !== statusFilter) return false;
      if (
        q &&
        !sp.commonName.toLowerCase().includes(q) &&
        !sp.scientificName.toLowerCase().includes(q) &&
        !sp.taxonomy.family.toLowerCase().includes(q) &&
        !sp.habitat.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, groupFilter, oceanFilter, biomeFilter, statusFilter]);

  if (selectedSpecies) {
    return (
      <SpeciesDetailView
        species={selectedSpecies}
        isSaved={collection.speciesIds.includes(selectedSpecies.id)}
        onToggleSave={() => toggleSpeciesBookmark(selectedSpecies.id)}
        onBack={() => openSpeciesDetail(null)}
        onDive={(biomeId) => descendIntoBiome(biomeId, BIOMES[biomeId].defaultDepthM)}
        qualityTier={qualityTier}
      />
    );
  }

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
            Marine Biodiversity Archive
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl [text-wrap:balance]">
            Marine Species Taxonomy, Locomotion & Conservation
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Inspect verified taxonomic profiles, IUCN Red List status, depth envelopes, and interactive 3D locomotion visualizations.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#0B1524] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search common name, scientific binomial, or family..."
                aria-label="Search marine species"
                className="min-h-[40px] w-full rounded-lg border border-slate-700/80 bg-[#08101C] pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <select
              value={oceanFilter}
              onChange={(e) => setOceanFilter(e.target.value as OceanBasinId | 'all')}
              aria-label="Filter species by ocean"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#08101C] px-3 text-sm text-slate-100"
            >
              <option value="all">All Oceans</option>
              <option value="pacific">Pacific Ocean</option>
              <option value="atlantic">Atlantic Ocean</option>
              <option value="indian">Indian Ocean</option>
              <option value="southern">Southern Ocean</option>
              <option value="arctic">Arctic Ocean</option>
            </select>

            <select
              value={biomeFilter}
              onChange={(e) => setBiomeFilter(e.target.value as BiomeId | 'all')}
              aria-label="Filter species by ecosystem"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#08101C] px-3 text-sm text-slate-100"
            >
              <option value="all">All Habitats</option>
              {Object.values(BIOMES).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ConservationStatus | 'all')}
              aria-label="Filter by conservation status"
              className="min-h-[40px] rounded-lg border border-slate-700/80 bg-[#08101C] px-3 text-sm text-slate-100"
            >
              <option value="all">All IUCN Statuses</option>
              <option value="Least Concern">Least Concern</option>
              <option value="Vulnerable">Vulnerable</option>
              <option value="Endangered">Endangered</option>
              <option value="Data Deficient">Data Deficient</option>
            </select>
          </div>

          {/* Interactive Group Segmented Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  groupFilter === g
                    ? 'bg-teal-400 text-slate-950 font-semibold'
                    : 'bg-[#101D30] text-slate-300 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Species Grid */}
        {filteredSpecies.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-800 bg-[#0B1524] p-10 text-center">
            <p className="text-base font-medium text-slate-200">
              No marine species match the selected filters
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setGroupFilter('All');
                setOceanFilter('all');
                setBiomeFilter('all');
                setStatusFilter('all');
              }}
              className="mt-4 rounded-lg border border-slate-700 bg-[#101D30] px-4 py-2 text-xs font-medium text-teal-300 hover:border-teal-400/50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSpecies.map((sp) => {
              const saved = collection.speciesIds.includes(sp.id);
              return (
                <article
                  key={sp.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0B1524] transition-colors hover:border-slate-700"
                >
                  <div className="relative h-40 w-full border-b border-slate-800/80">
                    <SpeciesIllustration
                      modelType={sp.model3D.type}
                      primaryColor={sp.model3D.primaryColor}
                      accentColor={sp.model3D.accentColor}
                      label={sp.commonName}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{sp.group}</span>
                        <span aria-hidden="true">·</span>
                        <span className={CONSERVATION_COLORS[sp.conservationStatus]}>
                          {sp.conservationStatus}
                        </span>
                        {sp.model3D.available && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-teal-300">3D Model</span>
                          </>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-lg font-bold text-slate-50">
                        {sp.commonName}
                      </h2>
                      <p className="text-xs italic text-slate-400">{sp.scientificName}</p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300 line-clamp-3">
                        {sp.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                      <span className="font-mono text-slate-400 tabular-nums">
                        {sp.depthRangeM[0]}–{sp.depthRangeM[1].toLocaleString()} m
                      </span>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleSpeciesBookmark(sp.id)}
                          aria-label={saved ? `Remove ${sp.commonName} from vault` : `Save ${sp.commonName} to vault`}
                          className={`${saved ? 'text-teal-300' : 'text-slate-400 hover:text-white'}`}
                        >
                          <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openSpeciesDetail(sp.id)}
                          className="font-semibold text-teal-300 hover:text-teal-200"
                        >
                          Open Dossier →
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

interface SpeciesDetailProps {
  species: MarineSpecies;
  isSaved: boolean;
  onToggleSave: () => void;
  onBack: () => void;
  onDive: (biomeId: BiomeId) => void;
  qualityTier: 'HIGH' | 'BALANCED' | 'LOW';
}

const SpeciesDetailView: React.FC<SpeciesDetailProps> = ({
  species,
  isSaved,
  onToggleSave,
  onBack,
  onDive,
  qualityTier,
}) => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<SpeciesViewerEngine | null>(null);
  const webgl = useMemo(() => detectWebGLSupport(), []);

  const [animSpeed, setAnimSpeed] = useState(1.0);
  const [wireframe, setWireframe] = useState(false);

  const [obisState, setObisState] = useState<{
    loading: boolean;
    data: ObisSummary | null;
    gbif: GbifSummary | null;
    error: string | null;
  }>({ loading: false, data: null, gbif: null, error: null });

  useEffect(() => {
    if (!species.model3D.available || !webgl.supported || !viewerRef.current) return;
    const engine = new SpeciesViewerEngine(
      viewerRef.current,
      species.model3D.type,
      species.model3D.primaryColor,
      species.model3D.accentColor,
      qualityTier,
    );
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [species.id, species.model3D.available, webgl.supported, qualityTier]);

  useEffect(() => {
    engineRef.current?.setAnimationSpeed(animSpeed);
  }, [animSpeed]);

  useEffect(() => {
    engineRef.current?.setWireframe(wireframe);
  }, [wireframe]);

  const handleQueryExternalRecords = async () => {
    setObisState({ loading: true, data: null, gbif: null, error: null });
    const [obisRes, gbifRes] = await Promise.all([
      species.obisTaxonId
        ? fetchObisSpeciesSummary(species.obisTaxonId)
        : Promise.resolve({ ok: false as const, error: 'No OBIS taxon ID configured.' }),
      fetchGbifTaxonVerification(species.scientificName),
    ]);

    if (!obisRes.ok && !gbifRes.ok) {
      setObisState({
        loading: false,
        data: null,
        gbif: null,
        error: obisRes.error || gbifRes.error,
      });
      return;
    }

    setObisState({
      loading: false,
      data: obisRes.ok ? obisRes.data : null,
      gbif: gbifRes.ok ? gbifRes.data : null,
      error: null,
    });
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1524] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-teal-400/50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Species Catalog</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSave}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium ${
                isSaved
                  ? 'border-teal-400/60 bg-teal-400/15 text-teal-200'
                  : 'border-slate-700 bg-[#0B1524] text-slate-200 hover:border-slate-500'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved in Field Log' : 'Save Species'}</span>
            </button>
            {species.biomeIds[0] && (
              <button
                type="button"
                onClick={() => onDive(species.biomeIds[0])}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore Habitat in 3D</span>
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Interactive 3D Specimen + Taxonomy Breakdown */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: 3D Specimen Turntable & Locomotion Controls */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#081526]">
              {species.model3D.available && webgl.supported ? (
                <div
                  ref={viewerRef}
                  className="h-[340px] w-full sm:h-[400px]"
                  aria-label={`Interactive 3D anatomical visualization of ${species.commonName}`}
                />
              ) : (
                <div className="h-[320px] w-full">
                  <SpeciesIllustration
                    modelType={species.model3D.type}
                    primaryColor={species.model3D.primaryColor}
                    accentColor={species.model3D.accentColor}
                    label={species.commonName}
                  />
                </div>
              )}

              <div className="border-t border-slate-800 bg-[#0B1524] p-4">
                {species.model3D.available && webgl.supported && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span>Swim Cadence:</span>
                      {[0.5, 1.0, 1.5].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setAnimSpeed(spd)}
                          className={`rounded px-2.5 py-1 font-mono text-xs ${
                            animSpeed === spd
                              ? 'bg-teal-400 text-slate-950 font-semibold'
                              : 'bg-[#101D30] text-slate-300'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setWireframe((w) => !w)}
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs ${
                        wireframe
                          ? 'border-sky-400 bg-sky-400/15 text-sky-300'
                          : 'border-slate-700 text-slate-300'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mesh Wireframe</span>
                    </button>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-slate-400">
                  {species.model3D.available
                    ? species.model3D.disclaimer
                    : '2D anatomical silhouette shown. Procedural 3D mesh for this taxon is queued for future modeling.'}
                </p>
              </div>
            </div>

            {/* Live OBIS & GBIF Verification Card */}
            <div className="mt-5 rounded-xl border border-slate-800 bg-[#0B1524] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Live Biodiversity Registry Lookup (OBIS / GBIF)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleQueryExternalRecords}
                  disabled={obisState.loading}
                  className="rounded-lg border border-slate-700 bg-[#101D30] px-3 py-1.5 text-xs font-medium text-sky-300 hover:border-sky-400/50 disabled:opacity-50"
                >
                  {obisState.loading ? 'Querying Registries...' : 'Verify Live Occurrences'}
                </button>
              </div>

              {obisState.data && (
                <div className="mt-3 border-t border-slate-800 pt-3 text-xs text-slate-300 space-y-1">
                  <p className="flex items-center gap-1.5 font-medium text-teal-300">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      OBIS Verified Occurrences:{' '}
                      <span className="font-mono tabular-nums">
                        {obisState.data.totalRecords.toLocaleString()}
                      </span>{' '}
                      georeferenced marine records
                    </span>
                  </p>
                  {obisState.data.sampleInstitution && (
                    <p className="text-slate-400">
                      Sample reporting institution: {obisState.data.sampleInstitution}
                      {obisState.data.sampleDepthM !== null
                        ? ` (logged depth: ${obisState.data.sampleDepthM} m)`
                        : ''}
                    </p>
                  )}
                  <a
                    href={obisState.data.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sky-300 hover:underline"
                  >
                    Inspect full OBIS taxon distribution ↗
                  </a>
                </div>
              )}

              {obisState.gbif && (
                <div className="mt-2 text-xs text-slate-400">
                  GBIF Backbone Match: <span className="text-slate-200">{obisState.gbif.canonicalName}</span>{' '}
                  ({obisState.gbif.taxonomicStatus}, confidence {obisState.gbif.confidence}%) ·{' '}
                  <a
                    href={obisState.gbif.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-300 hover:underline"
                  >
                    GBIF Record ↗
                  </a>
                </div>
              )}

              {obisState.error && (
                <p className="mt-3 text-xs text-orange-400">{obisState.error}</p>
              )}

              {!obisState.data && !obisState.gbif && !obisState.error && (
                <p className="mt-2 text-xs text-slate-500">
                  Queries public keyless APIs (`api.obis.org` & `api.gbif.org`) on demand with schema validation.
                </p>
              )}
            </div>
          </div>

          {/* Right: Scientific Classification & Biology */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-slate-800 bg-[#0B1524] p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{species.group}</span>
                <span aria-hidden="true">·</span>
                <span className={CONSERVATION_COLORS[species.conservationStatus]}>
                  Conservation Status: {species.conservationStatus}
                </span>
              </div>

              <h1 className="mt-2 text-3xl font-bold text-slate-50">
                {species.commonName}
              </h1>
              <p className="text-base italic text-slate-300">{species.scientificName}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-200">
                {species.description}
              </p>

              {/* Key Quantitative Characteristics */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-800/80 py-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-slate-400">Depth Range</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                    {species.depthRangeM[0]} – {species.depthRangeM[1].toLocaleString()} m
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Max Recorded Length</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                    {species.maxLengthCm >= 100
                      ? `${(species.maxLengthCm / 100).toFixed(1)} m`
                      : `${species.maxLengthCm} cm`}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Ocean Distribution</dt>
                  <dd className="mt-1 text-sm font-medium capitalize text-slate-100">
                    {species.oceans.join(', ')}
                  </dd>
                </div>
              </dl>

              {/* Taxonomy Table */}
              <div className="mt-6">
                <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Taxonomic Classification
                </h2>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                  {Object.entries(species.taxonomy).map(([rank, val]) => (
                    <div
                      key={rank}
                      className="rounded-lg border border-slate-800 bg-[#08101C] px-3 py-2"
                    >
                      <span className="capitalize text-slate-500">{rank}</span>
                      <p className="mt-0.5 font-medium text-slate-100">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-4 text-sm">
                <div>
                  <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Habitat & Diet
                  </h2>
                  <p className="mt-1 text-slate-300">{species.habitat}.</p>
                  <p className="mt-1 text-slate-300">
                    <span className="font-medium text-slate-100">Diet:</span> {species.diet}
                  </p>
                </div>

                <div>
                  <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Locomotion Biomechanics & Behavior
                  </h2>
                  <p className="mt-1 text-slate-300">{species.locomotionPattern}</p>
                  <p className="mt-1 text-slate-300">{species.behavior}</p>
                </div>

                <div>
                  <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Field Observations & Biological Notes
                  </h2>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                    {species.biologicalNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                    {species.observations.map((obs) => (
                      <li key={obs}>{obs}</li>
                    ))}
                  </ul>
                </div>

                <p className="border-t border-slate-800/80 pt-3 text-xs text-slate-500">
                  Conservation reference: {species.iucnReference}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
