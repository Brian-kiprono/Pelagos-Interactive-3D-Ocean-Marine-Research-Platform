export type OceanBasinId =
  | 'pacific'
  | 'atlantic'
  | 'indian'
  | 'southern'
  | 'arctic';

export type BiomeId =
  | 'coral-reef'
  | 'deep-sea'
  | 'open-ocean'
  | 'polar-ocean'
  | 'kelp-forest';

export type ConservationStatus =
  | 'Least Concern'
  | 'Near Threatened'
  | 'Vulnerable'
  | 'Endangered'
  | 'Critically Endangered'
  | 'Data Deficient';

export type DataProvenance =
  | 'verified-scientific'
  | 'educational-synthesis'
  | 'illustrative-demo';

export interface OceanBasin {
  id: OceanBasinId;
  name: string;
  surfaceAreaKm2: number;
  averageDepthM: number;
  maxDepthM: number;
  maxDepthFeature: string;
  coordinates: { lat: number; lng: number };
  summary: string;
  majorCurrents: string[];
  keyEcosystems: string[];
  sourceAttribution: string;
}

export interface OceanLocation {
  id: string;
  name: string;
  oceanId: OceanBasinId;
  region: string;
  countryOrTerritory: string;
  biomeId: BiomeId;
  coordinates: { lat: number; lng: number };
  depthRangeM: [number, number];
  typicalTempC: [number, number];
  salinityPsu: number;
  summary: string;
  ecosystemNotes: string;
  geologicalFeature: string;
  featuredSpeciesIds: string[];
  relatedExpeditionIds: string[];
  observations: string[];
  provenance: DataProvenance;
  sourceName: string;
  sourceUrl: string;
}

export type SpeciesGroup =
  | 'Sharks'
  | 'Whales'
  | 'Dolphins'
  | 'Rays'
  | 'Sea Turtles'
  | 'Jellyfish'
  | 'Cephalopods'
  | 'Reef Fish'
  | 'Deep-Sea Fish'
  | 'Corals & Crustaceans';

export type AnimalModelType =
  | 'shark'
  | 'manta-ray'
  | 'jellyfish'
  | 'sea-turtle'
  | 'whale'
  | 'reef-fish'
  | 'anglerfish';

export interface MarineSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  group: SpeciesGroup;
  taxonomy: {
    kingdom: string;
    phylum: string;
    class: string;
    order: string;
    family: string;
    genus: string;
  };
  habitat: string;
  biomeIds: BiomeId[];
  oceans: OceanBasinId[];
  depthRangeM: [number, number];
  maxLengthCm: number;
  diet: string;
  behavior: string;
  locomotionPattern: string;
  description: string;
  biologicalNotes: string[];
  conservationStatus: ConservationStatus;
  iucnReference: string;
  observations: string[];
  model3D: {
    available: boolean;
    type: AnimalModelType;
    classification: 'procedural-educational';
    disclaimer: string;
    primaryColor: string;
    accentColor: string;
  };
  obisTaxonId?: number;
}

export type ExpeditionCategory =
  | 'Deep-Sea Exploration'
  | 'Coral Reef Research'
  | 'Marine Biodiversity'
  | 'Oceanographic Surveys'
  | 'Marine Conservation'
  | 'Underwater Geology';

export interface ExpeditionMilestone {
  date: string;
  title: string;
  detail: string;
  depthM?: number;
  coordinates?: { lat: number; lng: number };
}

export interface ResearchExpedition {
  id: string;
  title: string;
  category: ExpeditionCategory;
  oceanId: OceanBasinId;
  locationName: string;
  coordinates: { lat: number; lng: number };
  dateRange: string;
  institution: string;
  vesselOrPlatform: string;
  objective: string;
  methods: string[];
  instruments: string[];
  observations: string[];
  discoveries: string[];
  timeline: ExpeditionMilestone[];
  relatedSpeciesIds: string[];
  relatedBiomeId: BiomeId;
  routeWaypoints?: Array<{ lat: number; lng: number; label: string }>;
  provenance: DataProvenance;
  sourceName: string;
  sourceUrl: string;
}

export interface ScientificDiscoveryTopic {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  depthZone: string;
  knowledgeStatus: 'Established Science' | 'Active Research' | 'Developing Hypothesis';
  summary: string;
  explanation: string[];
  uncertaintyNotes: string;
  interactiveDepthM?: number;
  relatedBiomeId?: BiomeId;
  relatedSpeciesIds: string[];
  relatedExpeditionIds: string[];
  references: Array<{ title: string; source: string; url: string }>;
}

export interface ConservationTopic {
  id: string;
  title: string;
  severityLabel: string;
  summary: string;
  causes: string[];
  consequences: string[];
  researchFindings: string[];
  mitigationEfforts: string[];
  authoritativeOrgs: Array<{ name: string; url: string }>;
  sourceNote: string;
}

export interface OceanDatasetMeta {
  id: string;
  title: string;
  description: string;
  source: string;
  sourceUrl: string;
  collectionPeriod: string;
  units: string;
  coverage: string;
  limitations: string;
  provenance: DataProvenance;
  lastUpdated: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'explorer' | 'researcher' | 'admin-demo';
  institution?: string;
  createdAt: string;
}

export interface SavedCollectionState {
  speciesIds: string[];
  discoveryIds: string[];
  expeditionIds: string[];
  locationIds: string[];
  explorationHistory: Array<{
    biomeId: BiomeId;
    locationName: string;
    maxDepthReachedM: number;
    timestamp: string;
  }>;
}
