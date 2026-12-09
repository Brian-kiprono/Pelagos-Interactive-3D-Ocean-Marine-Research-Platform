import React from 'react';
import { BRAND_CONFIG } from '@/src/app/config/brand.config';

export const AboutArchitectureView: React.FC = () => {
  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
          Platform Architecture & Scientific Integrity
        </p>
        <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl">
          About {BRAND_CONFIG.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          {BRAND_CONFIG.name} (working development codename: {BRAND_CONFIG.workingCodename}) is an open-architecture interactive 3D marine exploration platform combining physically informed underwater rendering with verified oceanographic records.
        </p>

        <section className="mt-8 rounded-xl border border-slate-800 bg-[#0B1524] p-6">
          <h2 className="text-lg font-bold text-slate-50">
            Visual Realism vs. Scientific Honesty
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
            <li>
              <span className="font-medium text-slate-100">Procedural 3D Environments & Fauna:</span>{' '}
              Coral reefs, kelp canopies, polar ice keels, pelagic waters, hydrothermal vents, and animated marine animals are procedurally constructed educational visualizations running smoothly in browser WebGL.
            </li>
            <li>
              <span className="font-medium text-slate-100">Beer-Lambert Depth Optics:</span>{' '}
              Underwater spectral absorption models differential red (650 nm) vs. blue (475 nm) attenuation and hydrostatic pressure increases dynamically as depth changes.
            </li>
            <li>
              <span className="font-medium text-slate-100">Verified Public APIs & Disclosed Baselines:</span>{' '}
              Live biodiversity queries connect directly to OBIS v3 and GBIF, live surface conditions query Open-Meteo Marine, and reference climate curves are explicitly labeled as educational/demonstration baselines.
            </li>
          </ul>
        </section>

        <section className="mt-6 rounded-xl border border-slate-800 bg-[#0B1524] p-6">
          <h2 className="text-lg font-bold text-slate-50">
            Backend-Ready Modular Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            All persistence, authentication, search, and media storage layers operate behind typed TypeScript interfaces (`IAuthService`, `IDatabaseService`, `IStorageService`, `ISearchService`). Out of the box, the platform runs in Local-First Demo Mode with zero paid subscriptions required. Production PostgreSQL/RLS schemas for Supabase and security rules for Firebase are included in `docs/`.
          </p>
        </section>
      </div>
    </main>
  );
};
