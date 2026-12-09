import React from 'react';
import { BRAND_CONFIG } from '@/src/app/config/brand.config';
import { usePlatform } from '@/src/app/providers/PlatformContext';

export const Footer: React.FC = () => {
  const { setRoute, setResearchSubTab } = usePlatform();

  return (
    <footer className="border-t border-slate-800/80 bg-[#050B14] py-10 text-sm text-slate-400">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div>
          <p className="font-display text-base font-semibold text-slate-100">
            {BRAND_CONFIG.name}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            {BRAND_CONFIG.tagline}. Scientific references attributed to NOAA, OBIS, GBIF, WHOI, MBARI, AIMS, BIOS, and AWI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
          <button
            type="button"
            onClick={() => setRoute('explore')}
            className="hover:text-teal-300 transition-colors"
          >
            Global Globe
          </button>
          <button
            type="button"
            onClick={() => setRoute('dive')}
            className="hover:text-teal-300 transition-colors"
          >
            3D Underwater Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setResearchSubTab('conservation');
              setRoute('research');
            }}
            className="hover:text-teal-300 transition-colors"
          >
            Conservation
          </button>
          <button
            type="button"
            onClick={() => setRoute('vault')}
            className="hover:text-teal-300 transition-colors"
          >
            Researcher Vault & CMS
          </button>
          <button
            type="button"
            onClick={() => setRoute('about')}
            className="hover:text-teal-300 transition-colors"
          >
            Architecture & Integrity
          </button>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-[1440px] flex-col justify-between gap-2 border-t border-slate-800/60 px-4 pt-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <span>
          © {BRAND_CONFIG.year} {BRAND_CONFIG.name} Open Marine Exploration Initiative · MIT License
        </span>
        <span>
          Procedural 3D ecosystems & anatomy are educational visualizations; factual metrics cite primary scientific sources.
        </span>
      </div>
    </footer>
  );
};
