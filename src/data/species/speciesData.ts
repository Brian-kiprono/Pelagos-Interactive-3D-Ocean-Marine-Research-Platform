import type { MarineSpecies } from '@/src/types/ocean';

const PROCEDURAL_MODEL_DISCLAIMER =
  'Procedural anatomical visualization built for interactive educational exploration and locomotion study (not a laser-scanned museum specimen).';

export const SPECIES_DATA: MarineSpecies[] = [
  {
    id: 'great-white-shark',
    commonName: 'Great White Shark',
    scientificName: 'Carcharodon carcharias',
    group: 'Sharks',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Lamniformes',
      family: 'Lamnidae',
      genus: 'Carcharodon',
    },
    habitat: 'Temperate and subtropical continental shelves and open pelagic corridors',
    biomeIds: ['open-ocean', 'kelp-forest'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [0, 1200],
    maxLengthCm: 610,
    diet: 'Marine mammals (pinnipeds), pelagic fish, rays, and cephalopods',
    behavior:
      'Regional endotherm maintaining elevated swimming muscle temperatures; performs transoceanic migrations between coastal foraging aggregations and pelagic zones.',
    locomotionPattern:
      'Thunniform lateral body and crescent caudal fin propulsion with rigid pectoral hydrofoils for lift.',
    description:
      'The largest extant macropredatory lamnid shark, distinguished by countershading, serrated triangular teeth, and electroreceptive ampullae of Lorenzini.',
    biologicalNotes: [
      'Capable of diving beyond 1,100 m in mesopelagic waters during open-ocean crossings.',
      'Uses countershading (slate-gray dorsal, white ventral) for pelagic camouflage.',
    ],
    conservationStatus: 'Vulnerable',
    iucnReference: 'IUCN Red List (Rigby et al., 2022 Assessment)',
    observations: [
      'Satellite archival tags reveal multi-month foraging stays in the Northeastern Pacific Shared Offshore Foraging Area.',
    ],
    model3D: {
      available: true,
      type: 'shark',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#475569',
      accentColor: '#cbd5e1',
    },
    obisTaxonId: 105838,
  },
  {
    id: 'blacktip-reef-shark',
    commonName: 'Blacktip Reef Shark',
    scientificName: 'Carcharhinus melanopterus',
    group: 'Sharks',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Carcharhiniformes',
      family: 'Carcharhinidae',
      genus: 'Carcharhinus',
    },
    habitat: 'Shallow tropical coral reef flats, lagoons, and outer reef slopes',
    biomeIds: ['coral-reef'],
    oceans: ['pacific', 'indian'],
    depthRangeM: [0, 75],
    maxLengthCm: 180,
    diet: 'Reef teleost fishes, cephalopods, and crustaceans',
    behavior:
      'Site-attached reef predator often patrolling shallow sand flats in small groups during rising tides.',
    locomotionPattern:
      'Carcharhiniform S-wave lateral undulation across the posterior trunk and asymmetric heterocercal tail.',
    description:
      'An agile tropical reef shark instantly identifiable by sharp black tips on its first dorsal and caudal fins.',
    biologicalNotes: [
      'Demonstrates strong natal philopatry to shallow mangrove and lagoon nurseries.',
      'Plays a key mesopredator role regulating herbivorous reef fish dynamics.',
    ],
    conservationStatus: 'Vulnerable',
    iucnReference: 'IUCN Red List (Simpfendorfer et al., 2020)',
    observations: [
      'Acoustic telemetry shows home ranges frequently under 5 km² on intact Pacific atolls.',
    ],
    model3D: {
      available: true,
      type: 'shark',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#78716c',
      accentColor: '#1e293b',
    },
    obisTaxonId: 217347,
  },
  {
    id: 'leopard-shark',
    commonName: 'Leopard Shark',
    scientificName: 'Triakis semifasciata',
    group: 'Sharks',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Carcharhiniformes',
      family: 'Triakidae',
      genus: 'Triakis',
    },
    habitat: 'Temperate kelp forests, rocky reefs, and muddy coastal bays',
    biomeIds: ['kelp-forest'],
    oceans: ['pacific'],
    depthRangeM: [0, 91],
    maxLengthCm: 210,
    diet: 'Clams, crabs, polychaete worms, octopus, and fish eggs',
    behavior:
      'Gregarious benthic-epibenthic shark using suction feeding to extract burrowing invertebrates near kelp edges.',
    locomotionPattern:
      'Sinusoidal anguilliform-subcarangiform lateral undulation suited to maneuvering through kelp stipes.',
    description:
      'Eastern Pacific houndshark marked with dark dorsal saddle bars and spots providing dappled camouflage over kelp-shaded sand.',
    biologicalNotes: [
      'Slow-growing and viviparous, taking 7–13 years to reach reproductive maturity.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Carlisle et al., 2015)',
    observations: [
      'Frequently aggregates in warm shallow estuaries during summer gestation periods.',
    ],
    model3D: {
      available: true,
      type: 'shark',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#85775e',
      accentColor: '#292524',
    },
    obisTaxonId: 271608,
  },
  {
    id: 'reef-manta-ray',
    commonName: 'Reef Manta Ray',
    scientificName: 'Mobula alfredi',
    group: 'Rays',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Myliobatiformes',
      family: 'Mobulidae',
      genus: 'Mobula',
    },
    habitat: 'Tropical coral reefs, lagoon channels, and productive coastal upwellings',
    biomeIds: ['coral-reef', 'open-ocean'],
    oceans: ['pacific', 'indian'],
    depthRangeM: [0, 432],
    maxLengthCm: 500,
    diet: 'Zooplankton (copepods, mysid shrimp, fish larvae) filtered via gill plates',
    behavior:
      'Visits specific coral cleaning stations for parasite removal by wrasses and performs coordinated barrel-rolling feeding spirals.',
    locomotionPattern:
      'Oscillatory mobuliform flapping of broad triangular pectoral wings with phase-lagged trailing edges.',
    description:
      'The second-largest ray species on Earth, featuring distinctive cephalic lobes that funnel zooplankton-rich water into a terminal mouth.',
    biologicalNotes: [
      'Possesses the largest brain-to-body ratio among all cartilaginous fishes.',
      'Individual ventral spot patterns remain stable for life, enabling photo-identification.',
    ],
    conservationStatus: 'Vulnerable',
    iucnReference: 'IUCN Red List (Marshall et al., 2022)',
    observations: [
      'Photographic databases in Raja Ampat and the Great Barrier Reef track individuals across decades.',
    ],
    model3D: {
      available: true,
      type: 'manta-ray',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#1e293b',
      accentColor: '#e2e8f0',
    },
    obisTaxonId: 1026118,
  },
  {
    id: 'california-bat-ray',
    commonName: 'Bat Ray',
    scientificName: 'Myliobatis californica',
    group: 'Rays',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Myliobatiformes',
      family: 'Myliobatidae',
      genus: 'Myliobatis',
    },
    habitat: 'Kelp forests, rocky reefs, and sandy estuaries',
    biomeIds: ['kelp-forest'],
    oceans: ['pacific'],
    depthRangeM: [0, 108],
    maxLengthCm: 180,
    diet: 'Bivalves, gastropods, crabs, and sea stars crushed with pavement-like dental plates',
    behavior:
      'Excavates feeding pits up to 20 cm deep in soft sediment using rhythmic wing-beats.',
    locomotionPattern:
      'Fluid oscillatory pectoral wing stroke gliding effortlessly between kelp holdfasts.',
    description:
      'An eagle ray of eastern Pacific kelp forests with a raised, blunt head and long whip-like tail bearing a defensive spine.',
    biologicalNotes: [
      'Dental plates continually grow and shed as worn teeth crush hard-shelled mollusks.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (van Hees et al., 2015)',
    observations: [
      'Commonly observed cruising mid-water through Monterey kelp corridors.',
    ],
    model3D: {
      available: true,
      type: 'manta-ray',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#4b453b',
      accentColor: '#cbd5e1',
    },
    obisTaxonId: 281621,
  },
  {
    id: 'humpback-whale',
    commonName: 'Humpback Whale',
    scientificName: 'Megaptera novaeangliae',
    group: 'Whales',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Mammalia',
      order: 'Artiodactyla',
      family: 'Balaenopteridae',
      genus: 'Megaptera',
    },
    habitat: 'Polar/temperate feeding grounds and tropical calving waters across all oceans',
    biomeIds: ['open-ocean', 'polar-ocean'],
    oceans: ['pacific', 'atlantic', 'indian', 'southern', 'arctic'],
    depthRangeM: [0, 400],
    maxLengthCm: 1700,
    diet: 'Euphausiids (krill) and small schooling fish (herring, capelin, anchovies)',
    behavior:
      'Engages in cooperative bubble-net feeding; males produce complex, culturally transmitted acoustic songs lasting hours.',
    locomotionPattern:
      'Powerful dorso-ventral vertical caudal fluke strokes coupled with sweeping maneuvers using elongated pectoral flippers.',
    description:
      'A migratory baleen whale famed for its tuberculate 5-meter pectoral flippers, ventral throat pleats, and acrobatic breaching.',
    biologicalNotes: [
      'Undertakes annual migrations exceeding 8,000 km between high-latitude feeding zones and tropical breeding lagoons.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Cooke, 2018 Global Assessment)',
    observations: [
      'Hydrophone arrays document regional song revolutions spreading across ocean basins.',
    ],
    model3D: {
      available: true,
      type: 'whale',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#1e293b',
      accentColor: '#e2e8f0',
    },
    obisTaxonId: 137092,
  },
  {
    id: 'beluga-whale',
    commonName: 'Beluga Whale',
    scientificName: 'Delphinapterus leucas',
    group: 'Marine Mammals' as unknown as MarineSpecies['group'],
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Mammalia',
      order: 'Artiodactyla',
      family: 'Monodontidae',
      genus: 'Delphinapterus',
    },
    habitat: 'Arctic and sub-Arctic sea-ice edges, fjords, and shallow estuaries',
    biomeIds: ['polar-ocean'],
    oceans: ['arctic'],
    depthRangeM: [0, 800],
    maxLengthCm: 550,
    diet: 'Arctic cod, capelin, squid, and benthic invertebrates',
    behavior:
      'Highly vocal toothed whale lacking a dorsal fin so it can swim smoothly beneath unbroken pack ice.',
    locomotionPattern:
      'Measured dorso-ventral fluke propulsion with flexible unfused cervical vertebrae allowing head rotation.',
    description:
      'White Arctic cetacean equipped with a bulbous acoustic melon used for precision echolocation under sea-ice keels.',
    biologicalNotes: [
      'Blubber layer accounts for up to 40% of total body mass for thermal insulation in -1.8 °C water.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Lowry et al., 2017; regional subpopulations vary)',
    observations: [
      'Acoustic recorders in Fram Strait and Svalbard track seasonal ice-edge foraging.',
    ],
    model3D: {
      available: true,
      type: 'whale',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#e2e8f0',
      accentColor: '#94a3b8',
    },
    obisTaxonId: 137115,
  },
  {
    id: 'bottlenose-dolphin',
    commonName: 'Common Bottlenose Dolphin',
    scientificName: 'Tursiops truncatus',
    group: 'Dolphins',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Mammalia',
      order: 'Artiodactyla',
      family: 'Delphinidae',
      genus: 'Tursiops',
    },
    habitat: 'Temperate and tropical coastal shelves and offshore pelagic basins',
    biomeIds: ['open-ocean', 'coral-reef'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [0, 500],
    maxLengthCm: 380,
    diet: 'Pelagic fish, squid, and crustaceans',
    behavior:
      'Lives in fission-fusion social pods using signature whistles for individual recognition and cooperative echolocation.',
    locomotionPattern:
      'High-frequency vertical tail-fluke oscillation enabling rapid bursts and bow-riding.',
    description:
      'Streamlined delphinid cetacean with a distinct rostrum, falcate dorsal fin, and sophisticated biosonar.',
    biologicalNotes: [
      'Capable of unihemispheric slow-wave sleep to maintain surface respiration while resting.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Wells et al., 2019)',
    observations: [
      'Offshore ecotypes exhibit deeper diving profiles than coastal populations.',
    ],
    model3D: {
      available: true,
      type: 'whale',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#64748b',
      accentColor: '#f1f5f9',
    },
    obisTaxonId: 137111,
  },
  {
    id: 'green-sea-turtle',
    commonName: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    group: 'Sea Turtles',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Reptilia',
      order: 'Testudines',
      family: 'Cheloniidae',
      genus: 'Chelonia',
    },
    habitat: 'Tropical seagrass meadows, coral reefs, and open-ocean migratory corridors',
    biomeIds: ['coral-reef', 'open-ocean'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [0, 140],
    maxLengthCm: 150,
    diet: 'Herbivorous as adults (seagrasses and marine algae); omnivorous as juveniles',
    behavior:
      'Grazes seagrass pastures, maintaining healthy meadow productivity, and rests tucked under coral ledges at night.',
    locomotionPattern:
      'Synchronized figure-8 power strokes of elongated fore-flippers generating underwater lift and thrust.',
    description:
      'Large marine reptile named for the green subdermal fat nourished by its herbivorous diet, featuring a smooth heart-shaped carapace.',
    biologicalNotes: [
      'Uses geomagnetic field cues to navigate thousands of kilometers back to natal nesting beaches.',
    ],
    conservationStatus: 'Endangered',
    iucnReference: 'IUCN Red List (Seminoff, 2004 / Ongoing Regional Reviews)',
    observations: [
      'Raine Island on the northern Great Barrier Reef hosts one of the largest remaining nesting rookeries.',
    ],
    model3D: {
      available: true,
      type: 'sea-turtle',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#3f6212',
      accentColor: '#ca8a04',
    },
    obisTaxonId: 137206,
  },
  {
    id: 'moon-jellyfish',
    commonName: 'Moon Jellyfish',
    scientificName: 'Aurelia aurita',
    group: 'Jellyfish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Cnidaria',
      class: 'Scyphozoa',
      order: 'Semaeostomeae',
      family: 'Ulmaridae',
      genus: 'Aurelia',
    },
    habitat: 'Coastal bays, open epipelagic waters, and temperate upwelling zones',
    biomeIds: ['open-ocean', 'kelp-forest'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [0, 200],
    maxLengthCm: 40,
    diet: 'Zooplankton, copepods, fish eggs, and protozoans captured on mucous bell surfaces',
    behavior:
      'Drifts with prevailing currents while using rhythmic bell contractions to remain within nutrient-rich strata.',
    locomotionPattern:
      'Rhythmic radial bell pulsation generating vortex rings for energy-efficient passive-elastic recoil.',
    description:
      'Translucent scyphozoan easily recognized by four horseshoe-shaped gonads visible through its saucer-like umbrella.',
    biologicalNotes: [
      'Energy efficiency of swimming rivals or exceeds most active marine swimmers due to passive bell recoil.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'Common pelagic cnidarian (not listed as threatened)',
    observations: [
      'Forms dense seasonal blooms in stratified coastal and shelf waters.',
    ],
    model3D: {
      available: true,
      type: 'jellyfish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#bae6fd',
      accentColor: '#f0abfc',
    },
    obisTaxonId: 135306,
  },
  {
    id: 'arctic-lions-mane-jelly',
    commonName: "Polar Lion's Mane Jellyfish",
    scientificName: 'Cyanea capillata',
    group: 'Jellyfish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Cnidaria',
      class: 'Scyphozoa',
      order: 'Semaeostomeae',
      family: 'Cyaneidae',
      genus: 'Cyanea',
    },
    habitat: 'Cold boreal, Arctic, and Southern polar pelagic waters',
    biomeIds: ['polar-ocean'],
    oceans: ['arctic', 'atlantic', 'pacific', 'southern'],
    depthRangeM: [0, 300],
    maxLengthCm: 200,
    diet: 'Zooplankton, small fishes, and other ctenophores or medusae',
    behavior:
      'Slow-pulsing cold-water medusa trailing hundreds of dense nematocyst-bearing tentacles.',
    locomotionPattern:
      'Deep, slow bell contractions producing stately vertical glide cycles.',
    description:
      'One of the largest known scyphozoan jellyfish species, thriving in cold polar and sub-polar seas.',
    biologicalNotes: [
      'Larger specimens develop deeper amber-crimson pigments in the central gastrovascular system.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'Widespread cold-water species',
    observations: [
      'Frequently documented beneath Arctic drift ice and North Atlantic fjords.',
    ],
    model3D: {
      available: true,
      type: 'jellyfish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#fb923c',
      accentColor: '#fde68a',
    },
    obisTaxonId: 135301,
  },
  {
    id: 'clown-anemonefish',
    commonName: 'Ocellaris Anemonefish',
    scientificName: 'Amphiprion ocellaris',
    group: 'Reef Fish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Actinopterygii',
      order: 'Ovalentaria',
      family: 'Pomacentridae',
      genus: 'Amphiprion',
    },
    habitat: 'Shallow Indo-Pacific coral reefs in obligate symbiosis with sea anemones',
    biomeIds: ['coral-reef'],
    oceans: ['pacific', 'indian'],
    depthRangeM: [1, 15],
    maxLengthCm: 11,
    diet: 'Benthic algae, copepods, and planktonic crustaceans',
    behavior:
      'Forms strict size-based social hierarchies inside host anemones; protected from stings by specialized mucus.',
    locomotionPattern:
      'Labriform pectoral-fin sculling paired with rapid caudal flicks for agile reef darting.',
    description:
      'Iconic coral-reef damselfish marked by vivid orange coloration and three crisp black-edged white bars.',
    biologicalNotes: [
      'Protandrous hermaphrodite: the largest individual in a group functions as the breeding female.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Allen et al., 2022)',
    observations: [
      'Symbiosis buffers reef fish from predation while fish waste nourishes anemone zooxanthellae.',
    ],
    model3D: {
      available: true,
      type: 'reef-fish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#f97316',
      accentColor: '#f8fafc',
    },
    obisTaxonId: 278395,
  },
  {
    id: 'garibaldi-damselfish',
    commonName: 'Garibaldi',
    scientificName: 'Hypsypops rubicundus',
    group: 'Reef Fish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Actinopterygii',
      order: 'Ovalentaria',
      family: 'Pomacentridae',
      genus: 'Hypsypops',
    },
    habitat: 'Temperate rocky reefs and kelp forests of the California coast',
    biomeIds: ['kelp-forest'],
    oceans: ['pacific'],
    depthRangeM: [1, 30],
    maxLengthCm: 36,
    diet: 'Sponges, bryozoans, small crustaceans, and red algae',
    behavior:
      'Territorial male tends red algal turf nests and vigorously defends rocky crevices against intruders.',
    locomotionPattern:
      'Quick labriform turns and short bursts among kelp holdfasts and boulder crevices.',
    description:
      'Brilliant scarlet-orange damselfish providing unmistakable visual contrast against emerald temperate kelp canopies.',
    biologicalNotes: [
      'Designated California’s official marine state fish and strictly protected from commercial harvest.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Allen et al., 2010)',
    observations: [
      'Juveniles display iridescent electric-blue spots that fade as individuals mature.',
    ],
    model3D: {
      available: true,
      type: 'reef-fish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#ea580c',
      accentColor: '#fb923c',
    },
    obisTaxonId: 278413,
  },
  {
    id: 'humpback-anglerfish',
    commonName: 'Humpback Blackdevil Anglerfish',
    scientificName: 'Melanocetus johnsonii',
    group: 'Deep-Sea Fish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Actinopterygii',
      order: 'Lophiiformes',
      family: 'Melanocetidae',
      genus: 'Melanocetus',
    },
    habitat: 'Mesopelagic and bathypelagic aphotic zones worldwide',
    biomeIds: ['deep-sea'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [400, 3000],
    maxLengthCm: 20,
    diet: 'Deep-sea lanternfish, crustaceans, and smaller bathypelagic fishes',
    behavior:
      'Ambush predator hovering quietly in aphotic water while waving a symbiotic bioluminescent bacterial esca lure.',
    locomotionPattern:
      'Slow, energy-conserving pectoral fin paddling and subtle tail drift.',
    description:
      'Globular deep-sea ceratioid anglerfish with a cavernous upward-angled jaw, recurved translucent teeth, and bioluminescent esca.',
    biologicalNotes: [
      'Displays extreme sexual dimorphism: females grow roughly ten times larger than free-living dwarf males.',
      'Photogenic lure hosts Aliivibrio-related symbiotic bioluminescent bacteria.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Arnold, 2015)',
    observations: [
      'First filmed alive in Monterey Canyon at ~600 m depth by MBARI ROV Doc Ricketts in 2014.',
    ],
    model3D: {
      available: true,
      type: 'anglerfish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#1e1b24',
      accentColor: '#38bdf8',
    },
    obisTaxonId: 126546,
  },
  {
    id: 'vampire-squid',
    commonName: 'Vampire Squid',
    scientificName: 'Vampyroteuthis infernalis',
    group: 'Cephalopods',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Mollusca',
      class: 'Cephalopoda',
      order: 'Vampyromorphida',
      family: 'Vampyroteuthidae',
      genus: 'Vampyroteuthis',
    },
    habitat: 'Oxygen Minimum Zone (OMZ) in bathypelagic waters',
    biomeIds: ['deep-sea'],
    oceans: ['pacific', 'atlantic', 'indian'],
    depthRangeM: [600, 1500],
    maxLengthCm: 30,
    diet: 'Marine snow detritus (dead plankton, fecal pellets, gelatinous remains)',
    behavior:
      'Deploys long retractile filaments to capture sinking marine snow rather than actively hunting live prey; ejects bioluminescent mucus when startled.',
    locomotionPattern:
      'Ear-like mantle fin undulation paired with gentle jetting when evading predators.',
    description:
      'Phylogenetic relic linking octopuses and squids, uniquely adapted to low-oxygen deep water via high-affinity hemocyanin blood.',
    biologicalNotes: [
      'Has the largest eye-to-body ratio of any known animal.',
    ],
    conservationStatus: 'Least Concern',
    iucnReference: 'IUCN Red List (Barratt & Allcock, 2014)',
    observations: [
      'MBARI ROV observations overturned decades of assumptions by showing it feeds on detrital marine snow.',
    ],
    model3D: {
      available: false,
      type: 'jellyfish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#7f1d1d',
      accentColor: '#38bdf8',
    },
    obisTaxonId: 342240,
  },
  {
    id: 'giant-isopod',
    commonName: 'Giant Deep-Sea Isopod',
    scientificName: 'Bathynomus giganteus',
    group: 'Corals & Crustaceans',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Arthropoda',
      class: 'Malacostraca',
      order: 'Isopoda',
      family: 'Cirolanidae',
      genus: 'Bathynomus',
    },
    habitat: 'Deep continental slopes and muddy abyssal seafloors',
    biomeIds: ['deep-sea'],
    oceans: ['atlantic', 'pacific'],
    depthRangeM: [170, 2140],
    maxLengthCm: 50,
    diet: 'Carrion (whale falls, dead fish, squid) and slow-moving benthic invertebrates',
    behavior:
      'Example of deep-sea gigantism; enters prolonged metabolic dormancy between rare benthic food falls.',
    locomotionPattern:
      'Seven pairs of walking pereiopods and pleopod swimming paddles.',
    description:
      'Armored benthic crustacean composed of seven overlapping thoracic tergites and compound eyes adapted to near-zero light.',
    biologicalNotes: [
      'Documented surviving over four years without food in controlled cold-water aquaria due to extremely slow metabolism.',
    ],
    conservationStatus: 'Data Deficient',
    iucnReference: 'Deep-sea benthic crustacean (regional stock data limited)',
    observations: [
      'Frequently attracted in numbers to baited deep-sea benthic camera landers.',
    ],
    model3D: {
      available: false,
      type: 'anglerfish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#78716c',
      accentColor: '#a8a29e',
    },
    obisTaxonId: 259296,
  },
  {
    id: 'antarctic-toothfish',
    commonName: 'Antarctic Toothfish',
    scientificName: 'Dissostichus mawsoni',
    group: 'Deep-Sea Fish',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Actinopterygii',
      order: 'Perciformes',
      family: 'Nototheniidae',
      genus: 'Dissostichus',
    },
    habitat: 'Antarctic continental shelf slopes and ice-covered deep basins',
    biomeIds: ['polar-ocean'],
    oceans: ['southern'],
    depthRangeM: [100, 2200],
    maxLengthCm: 200,
    diet: 'Icefish, squid, and pelagic crustaceans',
    behavior:
      'Achieves neutral buoyancy without a swim bladder through lipid-rich tissues and reduced bone mineralization.',
    locomotionPattern:
      'Steady subcarangiform cruising beneath polar sea-ice shelves.',
    description:
      'Large notothenioid predator of the Southern Ocean protected from freezing by blood-borne antifreeze glycoproteins.',
    biologicalNotes: [
      'Antifreeze glycoproteins lower the freezing point of blood below -1.9 °C seawater.',
    ],
    conservationStatus: 'Data Deficient',
    iucnReference: 'Managed under CCAMLR precautionary catch limits',
    observations: [
      'Key prey species for Weddell seals and Type C killer whales in the Ross and Weddell Seas.',
    ],
    model3D: {
      available: true,
      type: 'reef-fish',
      classification: 'procedural-educational',
      disclaimer: PROCEDURAL_MODEL_DISCLAIMER,
      primaryColor: '#64748b',
      accentColor: '#cbd5e1',
    },
    obisTaxonId: 234663,
  },
];

// Normalize beluga group display label cleanly
SPECIES_DATA.forEach((s) => {
  if (s.id === 'beluga-whale') {
    s.group = 'Whales';
  }
});
