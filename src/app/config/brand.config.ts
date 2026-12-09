export const BRAND_CONFIG = {
  /** Primary platform name (working codename: OCEANX — centralized for instant rebranding) */
  name: import.meta.env.VITE_APP_NAME || 'Pelagos',
  workingCodename: 'OCEANX',
  tagline:
    import.meta.env.VITE_APP_TAGLINE ||
    'Global Marine Exploration & Oceanographic Discovery',
  domain: 'pelagos-ocean.org',
  year: 2026,
  backendProvider: (import.meta.env.VITE_BACKEND_PROVIDER || 'local') as
    | 'local'
    | 'supabase'
    | 'firebase',
  apis: {
    obisBase: import.meta.env.VITE_OBIS_API_BASE || 'https://api.obis.org/v3',
    gbifBase: import.meta.env.VITE_GBIF_API_BASE || 'https://api.gbif.org/v1',
    openMeteoMarineBase:
      import.meta.env.VITE_OPEN_METEO_MARINE_BASE ||
      'https://marine-api.open-meteo.com/v1',
  },
  features: {
    enableDemoCms: true,
    enableAudioByDefault: false,
  },
} as const;

export type QualityTier = 'HIGH' | 'BALANCED' | 'LOW';

export interface QualityPreset {
  tier: QualityTier;
  label: string;
  pixelRatioMax: number;
  particleCount: number;
  fishCount: number;
  coralDensity: number;
  enableShadows: boolean;
  enableVolumetricRays: boolean;
  enableCaustics: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  HIGH: {
    tier: 'HIGH',
    label: 'High Fidelity',
    pixelRatioMax: 2,
    particleCount: 900,
    fishCount: 72,
    coralDensity: 1.0,
    enableShadows: true,
    enableVolumetricRays: true,
    enableCaustics: true,
  },
  BALANCED: {
    tier: 'BALANCED',
    label: 'Balanced',
    pixelRatioMax: 1.5,
    particleCount: 480,
    fishCount: 40,
    coralDensity: 0.68,
    enableShadows: true,
    enableVolumetricRays: true,
    enableCaustics: true,
  },
  LOW: {
    tier: 'LOW',
    label: 'Efficiency',
    pixelRatioMax: 1.0,
    particleCount: 200,
    fishCount: 20,
    coralDensity: 0.4,
    enableShadows: false,
    enableVolumetricRays: false,
    enableCaustics: false,
  },
};
