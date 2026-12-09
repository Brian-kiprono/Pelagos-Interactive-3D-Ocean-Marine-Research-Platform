import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Bookmark,
  BookOpen,
  Compass,
  ExternalLink,
  MapPin,
  ShieldAlert,
  Ship,
} from 'lucide-react';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { BIOMES } from '@/src/data/oceans/oceansData';
import { EXPEDITIONS_DATA } from '@/src/data/expeditions/expeditionsData';
import {
  CONSERVATION_DATA,
  DISCOVERIES_DATA,
} from '@/src/data/discoveries/discoveriesData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import type { ExpeditionCategory } from '@/src/types/ocean';

const EXP_CATEGORIES: Array<ExpeditionCategory | 'All'> = [
  'All',
  'Deep-Sea Exploration',
  'Coral Reef Research',
  'Marine Biodiversity',
  'Oceanographic Surveys',
  'Marine Conservation',
  'Underwater Geology',
];

export const ResearchHubView: React.FC = () => {
  const {
    researchSubTab,
    setResearchSubTab,
    focusedExpeditionId,
    openExpeditionDetail,
    focusedDiscoveryId,
    openDiscoveryDetail,
    openSpeciesDetail,
    descendIntoBiome,
    collection,
    toggleExpeditionBookmark,
    toggleDiscoveryBookmark,
  } = usePlatform();

  const [expCategory, setExpCategory] = useState<ExpeditionCategory | 'All'>('All');
  const [skipAnimations, setSkipAnimations] = useState(false);

  const selectedExpedition = useMemo(() => {
    return (
      EXPEDITIONS_DATA.find((e) => e.id === focusedExpeditionId) ?? EXPEDITIONS_DATA[0]
    );
  }, [focusedExpeditionId]);

  const selectedDiscovery = useMemo(() => {
    return (
      DISCOVERIES_DATA.find((d) => d.id === focusedDiscoveryId) ?? DISCOVERIES_DATA[0]
    );
  }, [focusedDiscoveryId]);

  const filteredExpeditions = useMemo(() => {
    if (expCategory === 'All') return EXPEDITIONS_DATA;
    return EXPEDITIONS_DATA.filter((e) => e.category === expCategory);
  }, [expCategory]);

  const storyContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (skipAnimations || prefersReduced || !storyContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.timeline-step', {
        opacity: 0,
        y: 14,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, storyContainerRef);
    return () => ctx.revert();
  }, [selectedExpedition.id, researchSubTab, skipAnimations]);

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header + Sub-Navigation Tabs */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
              Oceanographic Research & Discovery Center
            </p>
            <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl [text-wrap:balance]">
              Scientific Expeditions, Deep-Ocean Phenomena & Conservation
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1524] p-1">
              {(
                [
                  { id: 'expeditions', label: 'Expeditions' },
                  { id: 'discoveries', label: 'Discovery Center' },
                  { id: 'conservation', label: 'Conservation' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setResearchSubTab(tab.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    researchSubTab === tab.id
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSkipAnimations((s) => !s)}
              className="rounded-lg border border-slate-800 bg-[#0B1524] px-3 py-2 text-xs text-slate-400 hover:text-slate-200"
            >
              {skipAnimations ? 'Animations Off' : 'Skip Motion'}
            </button>
          </div>
        </div>

        {/* TAB 1: RESEARCH EXPEDITIONS */}
        {researchSubTab === 'expeditions' && (
          <div className="mt-8 space-y-8">
            {/* Expedition Global SVG Locator Map + Category Filters */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-800 bg-[#0B1524] p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Verified Expedition Coordinates
                  </h2>
                  <span className="text-xs text-slate-400">Select mission pin</span>
                </div>

                {/* Equirectangular SVG Ocean Locator */}
                <div className="mt-3 overflow-hidden rounded-lg border border-slate-800 bg-[#050B14]">
                  <svg viewBox="0 0 360 180" className="w-full h-auto" role="img" aria-label="Global expedition coordinates map">
                    <rect width="360" height="180" fill="#061222" />
                    {/* Subtle graticule */}
                    {[-60, -30, 0, 30, 60].map((lat) => (
                      <line
                        key={lat}
                        x1="0"
                        y1={90 - lat}
                        x2="360"
                        y2={90 - lat}
                        stroke="#1e293b"
                        strokeWidth="0.5"
                      />
                    ))}
                    {[-120, -60, 0, 60, 120].map((lng) => (
                      <line
                        key={lng}
                        x1={lng + 180}
                        y1="0"
                        x2={lng + 180}
                        y2="180"
                        stroke="#1e293b"
                        strokeWidth="0.5"
                      />
                    ))}
                    {EXPEDITIONS_DATA.map((exp) => {
                      const cx = exp.coordinates.lng + 180;
                      const cy = 90 - exp.coordinates.lat;
                      const active = exp.id === selectedExpedition.id;
                      return (
                        <g
                          key={exp.id}
                          onClick={() => openExpeditionDetail(exp.id)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={cx}
                            cy={cy}
                            r={active ? 6.5 : 4.2}
                            fill={active ? '#2DD4BF' : '#38BDF8'}
                            fillOpacity={active ? 0.95 : 0.75}
                            stroke="#060D17"
                            strokeWidth="1.2"
                          />
                          <text
                            x={cx + 7}
                            y={cy + 3}
                            fontSize="7"
                            fill={active ? '#F8FAFC' : '#94A3B8'}
                          >
                            {exp.locationName.split(',')[0].slice(0, 18)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Category Filter & List */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {EXP_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setExpCategory(c)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                        expCategory === c
                          ? 'bg-[#16263D] text-teal-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="mt-3 divide-y divide-slate-800/70">
                  {filteredExpeditions.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => openExpeditionDetail(exp.id)}
                      className={`flex w-full items-start justify-between gap-3 py-3 text-left transition-colors ${
                        exp.id === selectedExpedition.id
                          ? 'text-teal-300'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{exp.title}</p>
                        <p className="text-xs text-slate-400">
                          {exp.dateRange} · {exp.institution.split('(')[0]}
                        </p>
                      </div>
                      <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Expedition Story & Chronological Timeline */}
              <article
                ref={storyContainerRef}
                className="rounded-xl border border-slate-800 bg-[#0B1524] p-6 lg:col-span-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-teal-300">{selectedExpedition.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedExpedition.dateRange}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{selectedExpedition.oceanId} Ocean</span>
                    </div>
                    <h2 className="mt-1.5 text-2xl font-bold text-slate-50">
                      {selectedExpedition.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      {selectedExpedition.institution}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpeditionBookmark(selectedExpedition.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                      collection.expeditionIds.includes(selectedExpedition.id)
                        ? 'border-teal-400/50 bg-teal-400/15 text-teal-200'
                        : 'border-slate-700 bg-[#101D30] text-slate-200'
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={
                        collection.expeditionIds.includes(selectedExpedition.id)
                          ? 'currentColor'
                          : 'none'
                      }
                    />
                    <span>
                      {collection.expeditionIds.includes(selectedExpedition.id)
                        ? 'Saved'
                        : 'Save Mission'}
                    </span>
                  </button>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-4 border-y border-slate-800/80 py-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-1.5 text-slate-400">
                      <Ship className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Vessel / Platform</span>
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-slate-100">
                      {selectedExpedition.vesselOrPlatform}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Coordinates</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-slate-100 tabular-nums">
                      {selectedExpedition.coordinates.lat.toFixed(2)}°,{' '}
                      {selectedExpedition.coordinates.lng.toFixed(2)}° ({selectedExpedition.locationName})
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 space-y-5 text-sm">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Research Objective
                    </h3>
                    <p className="mt-1.5 leading-relaxed text-slate-200">
                      {selectedExpedition.objective}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        Methods & Protocols
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                        {selectedExpedition.methods.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        Scientific Instruments
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                        {selectedExpedition.instruments.map((inst) => (
                          <li key={inst}>{inst}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Chronological Research Timeline */}
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Mission Timeline
                    </h3>
                    <ol className="mt-3 space-y-3 border-l border-slate-700/70 pl-4">
                      {selectedExpedition.timeline.map((step) => (
                        <li key={step.title} className="timeline-step">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-medium text-teal-300">
                              {step.date}
                            </span>
                            {typeof step.depthM === 'number' && step.depthM > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-slate-400 tabular-nums">
                                  Depth {step.depthM.toLocaleString()} m
                                </span>
                              </>
                            )}
                          </div>
                          <p className="mt-0.5 font-semibold text-slate-100">{step.title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                            {step.detail}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Verified Observations & Discoveries
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-300">
                      {selectedExpedition.observations.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                      {selectedExpedition.discoveries.map((d) => (
                        <li key={d} className="text-slate-100">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {selectedExpedition.relatedSpeciesIds.map((sid) => {
                      const sp = SPECIES_DATA.find((s) => s.id === sid);
                      if (!sp) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => openSpeciesDetail(sid)}
                          className="text-xs font-medium text-sky-300 underline decoration-slate-700 underline-offset-4 hover:text-sky-200"
                        >
                          {sp.commonName}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={selectedExpedition.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
                    >
                      <span>{selectedExpedition.sourceName}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        descendIntoBiome(
                          selectedExpedition.relatedBiomeId,
                          BIOMES[selectedExpedition.relatedBiomeId].defaultDepthM,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Explore Biome 3D</span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* TAB 2: SCIENTIFIC DISCOVERY CENTER */}
        {researchSubTab === 'discoveries' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              {DISCOVERIES_DATA.map((topic) => {
                const active = topic.id === selectedDiscovery.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => openDiscoveryDetail(topic.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-teal-400/60 bg-[#101D30]'
                        : 'border-slate-800 bg-[#0B1524] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="text-teal-300">{topic.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.knowledgeStatus}</span>
                    </div>
                    <h2 className="mt-1 text-base font-bold text-slate-100">{topic.title}</h2>
                    <p className="mt-1 text-xs text-slate-400">{topic.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <article className="rounded-xl border border-slate-800 bg-[#0B1524] p-6 lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-teal-300">{selectedDiscovery.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedDiscovery.depthZone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-300">{selectedDiscovery.knowledgeStatus}</span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold text-slate-50 sm:text-3xl">
                    {selectedDiscovery.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">{selectedDiscovery.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDiscoveryBookmark(selectedDiscovery.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                    collection.discoveryIds.includes(selectedDiscovery.id)
                      ? 'border-teal-400/50 bg-teal-400/15 text-teal-200'
                      : 'border-slate-700 bg-[#101D30] text-slate-200'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={
                      collection.discoveryIds.includes(selectedDiscovery.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                  <span>
                    {collection.discoveryIds.includes(selectedDiscovery.id) ? 'Bookmarked' : 'Bookmark'}
                  </span>
                </button>
              </div>

              <div className="mt-6 max-w-prose space-y-4 text-sm leading-relaxed text-slate-200">
                <p className="font-medium text-slate-100">{selectedDiscovery.summary}</p>
                {selectedDiscovery.explanation.map((para) => (
                  <p key={para} className="text-slate-300">
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-6 rounded-lg border border-slate-800 bg-[#08101C] p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scientific Scope & Active Questions</span>
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {selectedDiscovery.uncertaintyNotes}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {selectedDiscovery.references.map((ref) => (
                    <a
                      key={ref.url}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                    >
                      <span>{ref.source}: {ref.title}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>

                {selectedDiscovery.relatedBiomeId && (
                  <button
                    type="button"
                    onClick={() =>
                      descendIntoBiome(
                        selectedDiscovery.relatedBiomeId!,
                        selectedDiscovery.interactiveDepthM,
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect at {selectedDiscovery.interactiveDepthM} m in 3D</span>
                  </button>
                )}
              </div>
            </article>
          </div>
        )}

        {/* TAB 3: MARINE CONSERVATION */}
        {researchSubTab === 'conservation' && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CONSERVATION_DATA.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B1524] p-6"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-orange-300">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.severityLabel}</span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-slate-50">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {item.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                    <div>
                      <h3 className="font-semibold tracking-wider text-slate-400 uppercase">
                        Primary Drivers
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                        {item.causes.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold tracking-wider text-slate-400 uppercase">
                        Observed Consequences
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                        {item.consequences.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-800 bg-[#08101C] p-3.5 text-xs">
                    <h3 className="font-semibold text-teal-300">
                      Empirical Findings & Conservation Action
                    </h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                      {item.researchFindings.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                      {item.mitigationEfforts.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-800/80 pt-3 text-xs">
                  <div className="flex flex-wrap gap-3">
                    {item.authoritativeOrgs.map((org) => (
                      <a
                        key={org.url}
                        href={org.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                      >
                        <span>{org.name}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">{item.sourceNote}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
