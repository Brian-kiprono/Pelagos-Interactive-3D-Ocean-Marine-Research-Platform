import type { OceanDatasetMeta } from '@/src/types/ocean';

export const OCEAN_DATASETS_META: Record<string, OceanDatasetMeta> = {
  depthProfile: {
    id: 'depth-profile-optics',
    title: 'Idealized Pelagic Depth Profile (Temperature, Salinity, Light & Pressure)',
    description:
      'Representative subtropical pelagic water column profile illustrating thermocline transition, Beer-Lambert red/blue irradiance decay, and hydrostatic pressure increase with depth.',
    source: 'Physical Oceanography Baseline (UNESCO / Beer-Lambert Optical Constants)',
    sourceUrl: 'https://oceanexplorer.noaa.gov/facts/light-in-ocean.html',
    collectionPeriod: 'Reference Standard Profile (0 – 4,000 m)',
    units: '°C / % Surface Irradiance / MPa',
    coverage: 'Subtropical Open Ocean Reference',
    limitations:
      'Representative educational baseline profile. Real CTD casts vary strongly by latitude, season, and coastal upwelling.',
    provenance: 'educational-synthesis',
    lastUpdated: '2026-01 Baseline',
  },
  sstAnomaly: {
    id: 'sst-demonstration-series',
    title: 'Reference Seasonal Sea Surface Temperature & Carbonate pH Trend (Illustrative)',
    description:
      'Illustrative multi-year reference series modeled on North Atlantic subtropical gyre seasonal cycles and long-term acidification slope for educational comparison.',
    source: 'Pelagos Demonstration Baseline (Modeled after BATS / NOAA ERSST patterns)',
    sourceUrl: 'https://bats.bios.asu.edu/',
    collectionPeriod: '2015 – 2025 (Illustrative Reference)',
    units: '°C (SST) / pH units (Total Scale)',
    coverage: 'Subtropical Reference Station (Demo)',
    limitations:
      'Clearly labeled demonstration baseline values used when external NOAA ERDDAP CSV feeds are not connected.',
    provenance: 'illustrative-demo',
    lastUpdated: 'Demo Dataset v1.0',
  },
  bathymetryFeatures: {
    id: 'global-bathymetry-features',
    title: 'Major Planetary Bathymetric Features',
    description:
      'Verified elevation and depth extremes across continental shelves, abyssal plains, mid-ocean ridges, and hadal subduction trenches.',
    source: 'GEBCO / NOAA ETOPO 2022 Global Relief Model',
    sourceUrl: 'https://www.gebco.net/',
    collectionPeriod: '2022 Compilation',
    units: 'Meters below sea level (m)',
    coverage: 'Global Oceans',
    limitations:
      'Depth values represent published feature maxima/means rounded to standard hydrographic precision.',
    provenance: 'verified-scientific',
    lastUpdated: '2022 Release',
  },
};

export interface DepthProfilePoint {
  depthM: number;
  zone: string;
  temperatureC: number;
  redLightPct: number;
  blueLightPct: number;
  pressureAtm: number;
}

export const REFERENCE_DEPTH_PROFILE: DepthProfilePoint[] = [
  { depthM: 0, zone: 'Surface', temperatureC: 24.0, redLightPct: 100.0, blueLightPct: 100.0, pressureAtm: 1.0 },
  { depthM: 10, zone: 'Epipelagic', temperatureC: 23.6, redLightPct: 3.0, blueLightPct: 81.9, pressureAtm: 2.0 },
  { depthM: 25, zone: 'Epipelagic', temperatureC: 22.8, redLightPct: 0.02, blueLightPct: 60.6, pressureAtm: 3.5 },
  { depthM: 50, zone: 'Epipelagic', temperatureC: 20.5, redLightPct: 0.0, blueLightPct: 36.8, pressureAtm: 6.0 },
  { depthM: 100, zone: 'Epipelagic', temperatureC: 16.2, redLightPct: 0.0, blueLightPct: 13.5, pressureAtm: 11.0 },
  { depthM: 200, zone: 'Mesopelagic', temperatureC: 11.8, redLightPct: 0.0, blueLightPct: 1.8, pressureAtm: 21.0 },
  { depthM: 500, zone: 'Mesopelagic', temperatureC: 7.4, redLightPct: 0.0, blueLightPct: 0.005, pressureAtm: 51.0 },
  { depthM: 1000, zone: 'Bathypelagic', temperatureC: 4.5, redLightPct: 0.0, blueLightPct: 0.0, pressureAtm: 101.0 },
  { depthM: 2000, zone: 'Bathypelagic', temperatureC: 2.8, redLightPct: 0.0, blueLightPct: 0.0, pressureAtm: 201.0 },
  { depthM: 4000, zone: 'Abyssopelagic', temperatureC: 1.8, redLightPct: 0.0, blueLightPct: 0.0, pressureAtm: 401.0 },
];

export interface DemoTimeSeriesPoint {
  year: string;
  meanSstC: number;
  surfacePh: number;
}

export const DEMO_CLIMATE_TREND: DemoTimeSeriesPoint[] = [
  { year: '2016', meanSstC: 23.1, surfacePh: 8.075 },
  { year: '2017', meanSstC: 23.0, surfacePh: 8.073 },
  { year: '2018', meanSstC: 23.15, surfacePh: 8.071 },
  { year: '2019', meanSstC: 23.25, surfacePh: 8.069 },
  { year: '2020', meanSstC: 23.3, surfacePh: 8.067 },
  { year: '2021', meanSstC: 23.2, surfacePh: 8.065 },
  { year: '2022', meanSstC: 23.35, surfacePh: 8.063 },
  { year: '2023', meanSstC: 23.62, surfacePh: 8.061 },
  { year: '2024', meanSstC: 23.71, surfacePh: 8.059 },
  { year: '2025', meanSstC: 23.58, surfacePh: 8.057 },
];

export interface BathymetricLandmark {
  name: string;
  type: 'Continental Shelf' | 'Mid-Ocean Ridge' | 'Seamount' | 'Abyssal Plain' | 'Hadal Trench';
  ocean: string;
  depthM: number;
  notes: string;
}

export const BATHYMETRIC_LANDMARKS: BathymetricLandmark[] = [
  {
    name: 'Global Mean Continental Shelf Edge',
    type: 'Continental Shelf',
    ocean: 'Global',
    depthM: 130,
    notes: 'Typical shelf break depth where shallow coastal seas drop steeply down the continental slope.',
  },
  {
    name: 'Mid-Atlantic Ridge Crest (Average)',
    type: 'Mid-Ocean Ridge',
    ocean: 'Atlantic',
    depthM: 2500,
    notes: 'Divergent tectonic plate boundary rising ~2,000 m above flanking abyssal plains.',
  },
  {
    name: 'Loihi (Kamaʻehuakanaloa) Seamount Summit',
    type: 'Seamount',
    ocean: 'Pacific',
    depthM: 975,
    notes: 'Active submarine volcano southeast of Hawaiʻi Island supporting iron-oxidizing microbial mats.',
  },
  {
    name: 'Sohm Abyssal Plain',
    type: 'Abyssal Plain',
    ocean: 'Atlantic',
    depthM: 5200,
    notes: 'Vast sediment-blanketed deep seafloor south of Newfoundland.',
  },
  {
    name: 'Puerto Rico Trench (Milwaukee Deep)',
    type: 'Hadal Trench',
    ocean: 'Atlantic',
    depthM: 8376,
    notes: 'Deepest point of the Atlantic Ocean along an oblique subduction boundary.',
  },
  {
    name: 'Mariana Trench (Challenger Deep)',
    type: 'Hadal Trench',
    ocean: 'Pacific',
    depthM: 10935,
    notes: 'Deepest known bathymetric point on Earth (~1,086 bar ambient pressure).',
  },
];
