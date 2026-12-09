import React, { Suspense, lazy } from 'react';
import { PlatformProvider, usePlatform } from '@/src/app/providers/PlatformContext';
import { ErrorBoundary } from '@/src/components/feedback/ErrorBoundary';
import { TopNavbar } from '@/src/components/layout/TopNavbar';
import { Footer } from '@/src/components/layout/Footer';
import { SearchModal } from '@/src/components/overlays/SearchModal';

// Code-split heavy 3D & chart feature modules for lightweight initial startup
const GlobalExploreView = lazy(() =>
  import('@/src/features/globe/GlobalExploreView').then((m) => ({
    default: m.GlobalExploreView,
  })),
);
const UnderwaterExploreView = lazy(() =>
  import('@/src/features/exploration/UnderwaterExploreView').then((m) => ({
    default: m.UnderwaterExploreView,
  })),
);
const SpeciesView = lazy(() =>
  import('@/src/features/marine-life/SpeciesView').then((m) => ({
    default: m.SpeciesView,
  })),
);
const ResearchHubView = lazy(() =>
  import('@/src/features/research/ResearchHubView').then((m) => ({
    default: m.ResearchHubView,
  })),
);
const OceanDataView = lazy(() =>
  import('@/src/features/ocean-data/OceanDataView').then((m) => ({
    default: m.OceanDataView,
  })),
);
const ResearcherVaultView = lazy(() =>
  import('@/src/features/profile/ResearcherVaultView').then((m) => ({
    default: m.ResearcherVaultView,
  })),
);
const AboutArchitectureView = lazy(() =>
  import('@/src/features/about/AboutArchitectureView').then((m) => ({
    default: m.AboutArchitectureView,
  })),
);

const RouteLoadingFallback: React.FC = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-[#060D17] px-4">
    <p className="text-sm text-slate-400">Loading ocean module...</p>
  </div>
);

const AppShell: React.FC = () => {
  const { route } = usePlatform();

  return (
    <div className="flex min-h-screen flex-col bg-[#060D17] text-[#F4F7FA]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-teal-400 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <TopNavbar />

      <div className="flex-1">
        <ErrorBoundary fallbackTitle="Ocean View Recovery">
          <Suspense fallback={<RouteLoadingFallback />}>
            {route === 'explore' && <GlobalExploreView />}
            {route === 'dive' && <UnderwaterExploreView />}
            {route === 'species' && <SpeciesView />}
            {route === 'research' && <ResearchHubView />}
            {route === 'data' && <OceanDataView />}
            {route === 'vault' && <ResearcherVaultView />}
            {route === 'about' && <AboutArchitectureView />}
          </Suspense>
        </ErrorBoundary>
      </div>

      <Footer />
      <SearchModal />
    </div>
  );
};

export default function App() {
  return (
    <PlatformProvider>
      <AppShell />
    </PlatformProvider>
  );
}
