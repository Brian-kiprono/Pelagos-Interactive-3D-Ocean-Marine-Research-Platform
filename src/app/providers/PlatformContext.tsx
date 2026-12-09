import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { QualityTier } from '@/src/app/config/brand.config';
import type { BiomeId, SavedCollectionState, UserProfile } from '@/src/types/ocean';
import { detectRecommendedQualityTier } from '@/src/scene/core/rendererFactory';
import { authService, type AuthSessionState } from '@/src/services/auth/authService';
import { databaseService } from '@/src/services/database/databaseService';

export type ActiveRoute =
  | 'explore'
  | 'dive'
  | 'species'
  | 'research'
  | 'data'
  | 'vault'
  | 'about';

export type ResearchSubTab = 'expeditions' | 'discoveries' | 'conservation';

interface PlatformContextValue {
  route: ActiveRoute;
  setRoute: (route: ActiveRoute) => void;
  researchSubTab: ResearchSubTab;
  setResearchSubTab: (tab: ResearchSubTab) => void;
  selectedBiome: BiomeId;
  selectedDepthM: number;
  selectedLocationId: string;
  descendIntoBiome: (biomeId: BiomeId, depthM?: number, locationId?: string) => void;
  focusedSpeciesId: string | null;
  openSpeciesDetail: (speciesId: string | null) => void;
  focusedExpeditionId: string | null;
  openExpeditionDetail: (expeditionId: string) => void;
  focusedDiscoveryId: string | null;
  openDiscoveryDetail: (discoveryId: string) => void;
  qualityTier: QualityTier;
  setQualityTier: (tier: QualityTier) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  authSession: AuthSessionState;
  loginDemo: (email: string, password: string) => Promise<void>;
  registerDemo: (input: {
    email: string;
    displayName: string;
    institution?: string;
    password: string;
  }) => Promise<void>;
  logoutDemo: () => Promise<void>;
  collection: SavedCollectionState;
  toggleSpeciesBookmark: (id: string) => Promise<void>;
  toggleExpeditionBookmark: (id: string) => Promise<void>;
  toggleDiscoveryBookmark: (id: string) => Promise<void>;
  toggleLocationBookmark: (id: string) => Promise<void>;
  recordDive: (biomeId: BiomeId, locationName: string, depthM: number) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRouteState] = useState<ActiveRoute>('explore');
  const [researchSubTab, setResearchSubTab] = useState<ResearchSubTab>('expeditions');
  const [selectedBiome, setSelectedBiome] = useState<BiomeId>('coral-reef');
  const [selectedDepthM, setSelectedDepthM] = useState<number>(14);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('great-barrier-reef');
  const [focusedSpeciesId, setFocusedSpeciesId] = useState<string | null>(null);
  const [focusedExpeditionId, setFocusedExpeditionId] = useState<string | null>(null);
  const [focusedDiscoveryId, setFocusedDiscoveryId] = useState<string | null>(null);
  const [qualityTier, setQualityTier] = useState<QualityTier>(() =>
    detectRecommendedQualityTier(),
  );
  const [searchOpen, setSearchOpen] = useState(false);

  const [authSession, setAuthSession] = useState<AuthSessionState>({
    user: null,
    mode: 'local-demo',
    isProductionSecure: false,
    notice: 'Initializing local-first session...',
  });
  const [collection, setCollection] = useState<SavedCollectionState>({
    speciesIds: [],
    discoveryIds: [],
    expeditionIds: [],
    locationIds: [],
    explorationHistory: [],
  });

  // Sync URL hash for clean SPA direct navigation & back/forward browser history
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '') as ActiveRoute;
      if (
        ['explore', 'dive', 'species', 'research', 'data', 'vault', 'about'].includes(hash)
      ) {
        setRouteState(hash);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const setRoute = useCallback((next: ActiveRoute) => {
    setRouteState(next);
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const session = await authService.getSession();
      const saved = await databaseService.getCollection(session.user?.id);
      if (active) {
        setAuthSession(session);
        setCollection(saved);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const descendIntoBiome = useCallback(
    (biomeId: BiomeId, depthM?: number, locationId?: string) => {
      setSelectedBiome(biomeId);
      if (typeof depthM === 'number') {
        setSelectedDepthM(depthM);
      } else {
        const defaults: Record<BiomeId, number> = {
          'coral-reef': 14,
          'kelp-forest': 18,
          'open-ocean': 45,
          'polar-ocean': 28,
          'deep-sea': 2200,
        };
        setSelectedDepthM(defaults[biomeId]);
      }
      if (locationId) setSelectedLocationId(locationId);
      setRoute('dive');
    },
    [setRoute],
  );

  const openSpeciesDetail = useCallback(
    (speciesId: string | null) => {
      setFocusedSpeciesId(speciesId);
      setRoute('species');
    },
    [setRoute],
  );

  const openExpeditionDetail = useCallback(
    (expeditionId: string) => {
      setFocusedExpeditionId(expeditionId);
      setResearchSubTab('expeditions');
      setRoute('research');
    },
    [setRoute],
  );

  const openDiscoveryDetail = useCallback(
    (discoveryId: string) => {
      setFocusedDiscoveryId(discoveryId);
      setResearchSubTab('discoveries');
      setRoute('research');
    },
    [setRoute],
  );

  const loginDemo = useCallback(async (email: string, password: string) => {
    const next = await authService.login(email, password);
    const saved = await databaseService.getCollection(next.user?.id);
    setAuthSession(next);
    setCollection(saved);
  }, []);

  const registerDemo = useCallback(
    async (input: {
      email: string;
      displayName: string;
      institution?: string;
      password: string;
    }) => {
      const next = await authService.register(input);
      const saved = await databaseService.getCollection(next.user?.id);
      setAuthSession(next);
      setCollection(saved);
    },
    [],
  );

  const logoutDemo = useCallback(async () => {
    const next = await authService.logout();
    const saved = await databaseService.getCollection(undefined);
    setAuthSession(next);
    setCollection(saved);
  }, []);

  const toggleSpeciesBookmark = useCallback(
    async (id: string) => {
      const next = await databaseService.toggleSpeciesBookmark(id, authSession.user?.id);
      setCollection(next);
    },
    [authSession.user?.id],
  );

  const toggleExpeditionBookmark = useCallback(
    async (id: string) => {
      const next = await databaseService.toggleExpeditionBookmark(id, authSession.user?.id);
      setCollection(next);
    },
    [authSession.user?.id],
  );

  const toggleDiscoveryBookmark = useCallback(
    async (id: string) => {
      const next = await databaseService.toggleDiscoveryBookmark(id, authSession.user?.id);
      setCollection(next);
    },
    [authSession.user?.id],
  );

  const toggleLocationBookmark = useCallback(
    async (id: string) => {
      const next = await databaseService.toggleLocationBookmark(id, authSession.user?.id);
      setCollection(next);
    },
    [authSession.user?.id],
  );

  const recordDive = useCallback(
    async (biomeId: BiomeId, locationName: string, depthM: number) => {
      const next = await databaseService.recordDiveHistory(
        { biomeId, locationName, maxDepthReachedM: depthM },
        authSession.user?.id,
      );
      setCollection(next);
    },
    [authSession.user?.id],
  );

  return (
    <PlatformContext.Provider
      value={{
        route,
        setRoute,
        researchSubTab,
        setResearchSubTab,
        selectedBiome,
        selectedDepthM,
        selectedLocationId,
        descendIntoBiome,
        focusedSpeciesId,
        openSpeciesDetail,
        focusedExpeditionId,
        openExpeditionDetail,
        focusedDiscoveryId,
        openDiscoveryDetail,
        qualityTier,
        setQualityTier,
        searchOpen,
        setSearchOpen,
        authSession,
        loginDemo,
        registerDemo,
        logoutDemo,
        collection,
        toggleSpeciesBookmark,
        toggleExpeditionBookmark,
        toggleDiscoveryBookmark,
        toggleLocationBookmark,
        recordDive,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
