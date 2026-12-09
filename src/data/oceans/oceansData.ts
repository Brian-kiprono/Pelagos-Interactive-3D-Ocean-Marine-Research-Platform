import type { OceanBasin, OceanLocation, BiomeId } from '@/src/types/ocean';

export interface BiomeDefinition {
  id: BiomeId;
  name: string;
  zoneName: string;
  defaultDepthM: number;
  minDepthM: number;
  maxDepthM: number;
  summary: string;
  ambientTempC: string;
  visibilityM: string;
  lightingPhysics: string;
  primarySpeciesIds: string[];
}

export const BIOMES: Record<BiomeId, BiomeDefinition> = {
  'coral-reef': {
    id: 'coral-reef',
    name: 'Tropical Coral Reef',
    zoneName: 'Epipelagic Photic Zone',
    defaultDepthM: 14,
    minDepthM: 2,
    maxDepthM: 45,
    summary:
      'Sun-drenched biogenic calcium carbonate structures supporting the highest marine biodiversity per unit area on Earth.',
    ambientTempC: '24 – 29 °C',
    visibilityM: '20 – 35 m',
    lightingPhysics:
      'Strong solar irradiance refracted through surface waves produces high-contrast caustic networks across shallow reef flats; red wavelengths remain partially visible above 10 m.',
    primarySpeciesIds: ['green-sea-turtle', 'reef-manta-ray', 'clown-anemonefish', 'blacktip-reef-shark'],
  },
  'kelp-forest': {
    id: 'kelp-forest',
    name: 'Temperate Kelp Forest',
    zoneName: 'Coastal Subtidal Zone',
    defaultDepthM: 18,
    minDepthM: 4,
    maxDepthM: 40,
    summary:
      'Cold, nutrient-rich upwelling waters dominated by towering Macrocystis pyrifera canopies that shelter dense coastal food webs.',
    ambientTempC: '10 – 16 °C',
    visibilityM: '8 – 18 m',
    lightingPhysics:
      'Chlorophyll and dissolved organic matter shift water transmission toward emerald-olive hues while dense surface fronds break sunlight into vertical shafts.',
    primarySpeciesIds: ['garibaldi-damselfish', 'leopard-shark', 'california-bat-ray'],
  },
  'open-ocean': {
    id: 'open-ocean',
    name: 'Open Pelagic Ocean',
    zoneName: 'Epipelagic to Mesopelagic Transition',
    defaultDepthM: 45,
    minDepthM: 5,
    maxDepthM: 350,
    summary:
      'Vast three-dimensional water column far from continental shelves, governed by currents, thermoclines, and migratory megafauna.',
    ambientTempC: '12 – 22 °C',
    visibilityM: '30 – 50 m',
    lightingPhysics:
      'Near-total absorption of red (>600 nm) and orange wavelengths leaves pure cobalt-cerulean scatter; downward irradiance drops exponentially with depth.',
    primarySpeciesIds: ['humpback-whale', 'great-white-shark', 'moon-jellyfish', 'bottlenose-dolphin'],
  },
  'polar-ocean': {
    id: 'polar-ocean',
    name: 'Polar Ice Ocean',
    zoneName: 'Cryopelagic Zone',
    defaultDepthM: 28,
    minDepthM: 3,
    maxDepthM: 150,
    summary:
      'Sub-zero brine channels beneath drifting sea-ice keels and glacial tongues that sustain sympagic algae and cold-adapted fauna.',
    ambientTempC: '-1.8 – 1.5 °C',
    visibilityM: '25 – 45 m',
    lightingPhysics:
      'Low solar elevation and sea-ice cover diffuse light into cool sapphire and pale glacial-blue tones with low biological turbidity in winter.',
    primarySpeciesIds: ['arctic-lions-mane-jelly', 'antarctic-toothfish', 'beluga-whale'],
  },
  'deep-sea': {
    id: 'deep-sea',
    name: 'Deep-Sea Abyssal & Vent Zone',
    zoneName: 'Bathypelagic to Abyssopelagic Zone',
    defaultDepthM: 2200,
    minDepthM: 1000,
    maxDepthM: 4000,
    summary:
      'Perpetual aphotic darkness under crushing hydrostatic pressure, punctuated by chemosynthetic hydrothermal chimneys and selective bioluminescence.',
    ambientTempC: '1.5 – 4 °C (Vents > 350 °C)',
    visibilityM: 'Limited to artificial or bioluminescent light',
    lightingPhysics:
      'Zero sunlight penetrates below 1,000 m. Illumination comes solely from submersible beams, superheated mineral vent glow, and luciferin-luciferase bioluminescence (~470 nm blue).',
    primarySpeciesIds: ['humpback-anglerfish', 'vampire-squid', 'giant-isopod'],
  },
};

export const OCEAN_BASINS: OceanBasin[] = [
  {
    id: 'pacific',
    name: 'Pacific Ocean',
    surfaceAreaKm2: 165250000,
    averageDepthM: 4280,
    maxDepthM: 10935,
    maxDepthFeature: 'Challenger Deep, Mariana Trench',
    coordinates: { lat: 8.5, lng: -155.0 },
    summary:
      'Earth’s largest and deepest oceanic division, spanning nearly a third of the planetary surface and bordered by active subduction trenches and the Coral Triangle.',
    majorCurrents: ['Kuroshio Current', 'Humboldt Current', 'North Equatorial Current', 'California Current'],
    keyEcosystems: ['Coral Triangle reefs', 'Mariana hadal trenches', 'Monterey kelp canyons', 'Galapagos upwelling'],
    sourceAttribution: 'NOAA National Centers for Environmental Information (ETOPO 2022)',
  },
  {
    id: 'atlantic',
    name: 'Atlantic Ocean',
    surfaceAreaKm2: 85133000,
    averageDepthM: 3646,
    maxDepthM: 8376,
    maxDepthFeature: 'Milwaukee Deep, Puerto Rico Trench',
    coordinates: { lat: 22.0, lng: -42.0 },
    summary:
      'An S-shaped meridional basin bisected by the Mid-Atlantic Ridge, driving global thermohaline overturning circulation via North Atlantic Deep Water formation.',
    majorCurrents: ['Gulf Stream', 'North Atlantic Drift', 'Benguela Current', 'Brazil Current'],
    keyEcosystems: ['Sargasso Sea pelagic gyre', 'Mid-Atlantic hydrothermal vents', 'Caribbean barrier reefs'],
    sourceAttribution: 'NOAA NCEI / GEBCO Bathymetric Compilation',
  },
  {
    id: 'indian',
    name: 'Indian Ocean',
    surfaceAreaKm2: 70560000,
    averageDepthM: 3741,
    maxDepthM: 7290,
    maxDepthFeature: 'Java (Sunda) Trench',
    coordinates: { lat: -16.0, lng: 76.0 },
    summary:
      'Bounded to the north by Asia and strongly modulated by seasonal monsoon wind reversals, shaping intense coastal upwelling and tropical reef corridors.',
    majorCurrents: ['Agulhas Current', 'Somali Current', 'South Equatorial Current'],
    keyEcosystems: ['Chagos & Maldives atolls', 'Mozambique Channel megafauna corridors', 'Central Indian Ridge vents'],
    sourceAttribution: 'NOAA NCEI / UNESCO-IOC Indian Ocean Data',
  },
  {
    id: 'southern',
    name: 'Southern Ocean',
    surfaceAreaKm2: 21960000,
    averageDepthM: 3270,
    maxDepthM: 7432,
    maxDepthFeature: 'Factorian Deep, South Sandwich Trench',
    coordinates: { lat: -62.0, lng: 10.0 },
    summary:
      'Encircling Antarctica south of 60°S, driven by the unobstructed Antarctic Circumpolar Current and vital to global carbon sequestration and krill-based food webs.',
    majorCurrents: ['Antarctic Circumpolar Current', 'Weddell Gyre', 'Ross Gyre'],
    keyEcosystems: ['Weddell Sea pack ice', 'Antarctic continental shelf sponge gardens', 'Sub-Antarctic seamounts'],
    sourceAttribution: 'International Hydrographic Organization / SCAR',
  },
  {
    id: 'arctic',
    name: 'Arctic Ocean',
    surfaceAreaKm2: 15558000,
    averageDepthM: 1205,
    maxDepthM: 5550,
    maxDepthFeature: 'Molloy Hole, Fram Strait',
    coordinates: { lat: 79.0, lng: 5.0 },
    summary:
      'The smallest and shallowest major ocean basin, characterized by wide continental shelves, seasonal sea ice cover, and rapid polar amplification.',
    majorCurrents: ['Beaufort Gyre', 'Transpolar Drift Stream', 'West Spitsbergen Current'],
    keyEcosystems: ['Under-ice brine communities', 'Fram Strait deep basin', 'Barents Sea shelf'],
    sourceAttribution: 'IBCAO (International Bathymetric Chart of the Arctic Ocean)',
  },
];

export const OCEAN_LOCATIONS: OceanLocation[] = [
  {
    id: 'great-barrier-reef',
    name: 'Great Barrier Reef Marine Park (Northern Sector)',
    oceanId: 'pacific',
    region: 'Coral Sea',
    countryOrTerritory: 'Australia',
    biomeId: 'coral-reef',
    coordinates: { lat: -16.75, lng: 146.25 },
    depthRangeM: [2, 45],
    typicalTempC: [23.5, 29.0],
    salinityPsu: 35.1,
    summary:
      'The world’s largest coral reef system, stretching over 2,300 km along Queensland’s continental shelf and encompassing thousands of individual reefs.',
    ecosystemNotes:
      'High hard-coral cover (Acropora, Porites) supports reef sharks, green sea turtles, and planktivorous reef manta rays along outer shelf drop-offs.',
    geologicalFeature: 'Continental shelf barrier reef complex',
    featuredSpeciesIds: ['green-sea-turtle', 'reef-manta-ray', 'clown-anemonefish', 'blacktip-reef-shark'],
    relatedExpeditionIds: ['aims-reef-monitoring'],
    observations: [
      'Calcification rates closely track aragonite saturation state and summer thermal stress (Degree Heating Weeks).',
      'Outer ribbon reefs exhibit clearer oceanic flushing than inshore turbid reefs.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Australian Institute of Marine Science (AIMS) / NOAA Coral Reef Watch',
    sourceUrl: 'https://www.aims.gov.au/',
  },
  {
    id: 'mariana-trench',
    name: 'Mariana Trench & Challenger Deep Rim',
    oceanId: 'pacific',
    region: 'Western Pacific Subduction Zone',
    countryOrTerritory: 'Mariana Islands / International Waters',
    biomeId: 'deep-sea',
    coordinates: { lat: 11.37, lng: 142.59 },
    depthRangeM: [1500, 10935],
    typicalTempC: [1.2, 2.5],
    salinityPsu: 34.7,
    summary:
      'Formed by the subduction of the Pacific Plate beneath the Mariana Plate, creating Earth’s deepest known seafloor depression.',
    ecosystemNotes:
      'Above 4,000 m, bathypelagic fish and bioluminescent cephalopods drift in marine snow; deeper hadal zones host snailfish and giant amphipods.',
    geologicalFeature: 'Oceanic-oceanic convergent subduction trench',
    featuredSpeciesIds: ['humpback-anglerfish', 'vampire-squid', 'giant-isopod'],
    relatedExpeditionIds: ['trieste-challenger-1960', 'hadal-lander-demo'],
    observations: [
      'Hydrostatic pressure exceeds 1,080 atmospheres at Challenger Deep (~10,935 m).',
      'Serpentinite mud volcanoes on the forearc host chemosynthetic microbial communities.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'NOAA Ocean Exploration / Caladan Oceanic Bathymetry',
    sourceUrl: 'https://oceanexplorer.noaa.gov/',
  },
  {
    id: 'monterey-canyon',
    name: 'Monterey Submarine Canyon & Kelp Shelf',
    oceanId: 'pacific',
    region: 'California Current System',
    countryOrTerritory: 'United States',
    biomeId: 'kelp-forest',
    coordinates: { lat: 36.79, lng: -122.05 },
    depthRangeM: [6, 3600],
    typicalTempC: [9.5, 15.0],
    salinityPsu: 33.6,
    summary:
      'One of North America’s deepest submarine canyons, cutting directly into coastal rocky reefs dominated by giant kelp forests.',
    ecosystemNotes:
      'Seasonal coastal upwelling drives massive phytoplankton blooms that sustain kelp canopies, rockfish, leopard sharks, and migrating cetaceans.',
    geologicalFeature: 'Continental margin submarine canyon',
    featuredSpeciesIds: ['garibaldi-damselfish', 'leopard-shark', 'california-bat-ray', 'humpback-whale'],
    relatedExpeditionIds: ['mbari-canyon-rov'],
    observations: [
      'Deep cold nutrient-rich water wells up directly from canyon walls into nearshore kelp beds.',
      'Sharp acoustic scattering layers migrate vertically every dusk and dawn.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Monterey Bay Aquarium Research Institute (MBARI)',
    sourceUrl: 'https://www.mbari.org/',
  },
  {
    id: 'sargasso-sea',
    name: 'Sargasso Sea Pelagic Gyre',
    oceanId: 'atlantic',
    region: 'North Atlantic Subtropical Gyre',
    countryOrTerritory: 'High Seas (Bermuda Adjacent)',
    biomeId: 'open-ocean',
    coordinates: { lat: 28.5, lng: -64.0 },
    depthRangeM: [10, 4500],
    typicalTempC: [18.0, 26.5],
    salinityPsu: 36.6,
    summary:
      'The only sea defined entirely by ocean currents rather than coastlines, famous for floating Sargassum mats and ultra-clear oligotrophic waters.',
    ecosystemNotes:
      'Critical spawning habitat for European and American eels and a nursery corridor for juvenile sea turtles and pelagic fishes.',
    geologicalFeature: 'Abyssal plain bounded by subtropical boundary currents',
    featuredSpeciesIds: ['moon-jellyfish', 'great-white-shark', 'bottlenose-dolphin', 'green-sea-turtle'],
    relatedExpeditionIds: ['bios-bats-timeseries'],
    observations: [
      'Home to the Bermuda Atlantic Time-series Study (BATS), operating continuously since 1988.',
      'High water clarity allows sunlit photosynthesis down past 120 m.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Sargasso Sea Commission / Bermuda Institute of Ocean Sciences',
    sourceUrl: 'https://www.sargassoseacommission.org/',
  },
  {
    id: 'galapagos-rift',
    name: 'Galápagos Rift & Hydrothermal Vent Field',
    oceanId: 'pacific',
    region: 'Eastern Tropical Pacific',
    countryOrTerritory: 'Ecuador (Galápagos Marine Reserve)',
    biomeId: 'deep-sea',
    coordinates: { lat: 0.8, lng: -86.15 },
    depthRangeM: [2400, 2700],
    typicalTempC: [2.0, 2.5],
    salinityPsu: 34.6,
    summary:
      'Historic seafloor spreading center where hydrothermal vents and chemosynthetic ecosystems were first directly observed in 1977.',
    ecosystemNotes:
      'Sulfur-oxidizing bacteria form the base of an independent food web supporting Riftia tube worms, vent crabs, and deep-sea fish.',
    geologicalFeature: 'Mid-ocean ridge hydrothermal spreading axis',
    featuredSpeciesIds: ['humpback-anglerfish', 'giant-isopod', 'vampire-squid'],
    relatedExpeditionIds: ['alvin-galapagos-1977'],
    observations: [
      '1977 Alvin dives revolutionized biology by proving ecosystems thrive without solar energy.',
      'Vent plumes eject dissolved iron, manganese, and hydrogen sulfide into bottom waters.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Woods Hole Oceanographic Institution (WHOI)',
    sourceUrl: 'https://www.whoi.edu/',
  },
  {
    id: 'raja-ampat',
    name: 'Raja Ampat Coral Triangle Hotspot',
    oceanId: 'pacific',
    region: 'Indonesian Throughflow / Coral Triangle',
    countryOrTerritory: 'Indonesia',
    biomeId: 'coral-reef',
    coordinates: { lat: -0.5, lng: 130.5 },
    depthRangeM: [3, 60],
    typicalTempC: [27.0, 30.0],
    salinityPsu: 34.3,
    summary:
      'Global epicenter of marine biodiversity, hosting over 75% of all known reef-building coral species and dense pelagic manta aggregations.',
    ecosystemNotes:
      'Strong tidal channels sweep plankton across limestone karst islands, feeding reef manta rays, wobbegongs, and over 1,500 reef fish species.',
    geologicalFeature: 'Karst limestone archipelago & oceanic throughflow straits',
    featuredSpeciesIds: ['reef-manta-ray', 'clown-anemonefish', 'blacktip-reef-shark', 'green-sea-turtle'],
    relatedExpeditionIds: ['tara-pacific-coral'],
    observations: [
      'Strong localized cooling upwellings have historically buffered several reefs from severe thermal bleaching.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Coral Triangle Initiative / Bird’s Head Seascape Research',
    sourceUrl: 'https://coraltriangleinitiative.org/',
  },
  {
    id: 'weddell-sea',
    name: 'Weddell Sea Pack Ice & Abyssal Slope',
    oceanId: 'southern',
    region: 'Atlantic Sector of Antarctica',
    countryOrTerritory: 'Antarctic Treaty Area',
    biomeId: 'polar-ocean',
    coordinates: { lat: -71.5, lng: -35.0 },
    depthRangeM: [10, 4200],
    typicalTempC: [-1.8, 0.4],
    salinityPsu: 34.5,
    summary:
      'A vast polar gyre covered by multi-year sea ice and massive tabular icebergs, serving as a primary formation site for Antarctic Bottom Water.',
    ecosystemNotes:
      'Under-ice microalgae bloom in spring, fueling Antarctic krill swarms, icefish with antifreeze glycoproteins, and polar cetaceans.',
    geologicalFeature: 'Glaciated continental shelf & polar oceanic gyre',
    featuredSpeciesIds: ['antarctic-toothfish', 'arctic-lions-mane-jelly', 'humpback-whale'],
    relatedExpeditionIds: ['weddell-ice-drift'],
    observations: [
      'Dense, cold, saline water sinks along the Filchner-Ronne shelf slope to ventilate global abyssal basins.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Alfred Wegener Institute (AWI) / SCAR',
    sourceUrl: 'https://www.awi.de/en/',
  },
  {
    id: 'fram-strait',
    name: 'Fram Strait & Svalbard Ice Edge',
    oceanId: 'arctic',
    region: 'Greenland–Norwegian Sea Passage',
    countryOrTerritory: 'Svalbard / International Waters',
    biomeId: 'polar-ocean',
    coordinates: { lat: 78.9, lng: 4.5 },
    depthRangeM: [15, 5550],
    typicalTempC: [-1.6, 3.2],
    salinityPsu: 34.8,
    summary:
      'The sole deep-water connection between the Arctic Ocean and the world’s other oceans, where warm Atlantic water meets cold polar outflow.',
    ecosystemNotes:
      'Dynamic marginal ice zone supporting beluga whales, polar cod, and cold-adapted gelatinous zooplankton.',
    geologicalFeature: 'Deep polar gateway & Molloy Transform Fault',
    featuredSpeciesIds: ['beluga-whale', 'arctic-lions-mane-jelly', 'antarctic-toothfish'],
    relatedExpeditionIds: ['hausgarten-arctic-observatory'],
    observations: [
      'Site of the AWI HAUSGARTEN deep-sea observatory monitoring Arctic warming since 1999.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'Alfred Wegener Institute HAUSGARTEN Observatory',
    sourceUrl: 'https://www.awi.de/en/',
  },
  {
    id: 'chagos-archipelago',
    name: 'Chagos Archipelago Pelagic Atolls',
    oceanId: 'indian',
    region: 'Central Indian Ocean',
    countryOrTerritory: 'Indian Ocean Marine Protected Area',
    biomeId: 'open-ocean',
    coordinates: { lat: -6.2, lng: 71.8 },
    depthRangeM: [10, 3500],
    typicalTempC: [26.0, 29.2],
    salinityPsu: 35.0,
    summary:
      'Remote oceanic atoll chain rising abruptly from the Chagos–Laccadive Ridge, acting as a natural laboratory for unfished Indian Ocean pelagic dynamics.',
    ecosystemNotes:
      'Steep atoll drop-offs attract oceanic sharks, pelagic rays, sea turtles, and schooling tunas.',
    geologicalFeature: 'Volcanic hotspot oceanic ridge & coral atoll complex',
    featuredSpeciesIds: ['blacktip-reef-shark', 'reef-manta-ray', 'bottlenose-dolphin', 'green-sea-turtle'],
    relatedExpeditionIds: ['indian-ocean-atoll-survey'],
    observations: [
      'Minimal local human footprint isolates global ocean warming signals from local overfishing pressures.',
    ],
    provenance: 'verified-scientific',
    sourceName: 'ZSL / Bertarelli Programme in Marine Science',
    sourceUrl: 'https://www.zsl.org/',
  },
];
