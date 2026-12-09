import type {
  ScientificDiscoveryTopic,
  ConservationTopic,
} from '@/src/types/ocean';

export const DISCOVERIES_DATA: ScientificDiscoveryTopic[] = [
  {
    id: 'hydrothermal-vents',
    title: 'Hydrothermal Vents & Chemosynthesis',
    subtitle: 'Life sustained by geothermal chemistry rather than sunlight',
    category: 'Deep-Sea Ecology',
    depthZone: 'Bathypelagic / Abyssal (1,500 – 4,000 m)',
    knowledgeStatus: 'Established Science',
    summary:
      'Along mid-ocean ridges and back-arc basins, cold seawater percolates into fractured oceanic crust, heats above 350 °C near magma chambers, and erupts loaded with dissolved minerals and hydrogen sulfide.',
    explanation: [
      'Unlike terrestrial and surface-marine ecosystems powered by photosynthesis, hydrothermal vent communities rely on chemosynthesis: specialized microbes oxidize hydrogen sulfide (H₂S) or methane to fix inorganic carbon into organic biomass.',
      'Giant tube worms (Riftia pachyptila) lack mouths and digestive tracts as adults; instead, they house billions of symbiotic sulfide-oxidizing bacteria inside a specialized organ called the trophosome.',
    ],
    uncertaintyNotes:
      'While vent chemosynthesis is firmly established, scientists continue investigating how larval vent organisms disperse across hundreds of kilometers of barren abyssal plain between active vent fields.',
    interactiveDepthM: 2500,
    relatedBiomeId: 'deep-sea',
    relatedSpeciesIds: ['humpback-anglerfish', 'giant-isopod'],
    relatedExpeditionIds: ['alvin-galapagos-1977'],
    references: [
      {
        title: 'Hydrothermal Vent Ecosystems Overview',
        source: 'Woods Hole Oceanographic Institution',
        url: 'https://www.whoi.edu/know-your-ocean/ocean-topics/seafloor-below/hydrothermal-vents/',
      },
      {
        title: 'NOAA Ocean Exploration: Deep-Sea Vents',
        source: 'NOAA',
        url: 'https://oceanexplorer.noaa.gov/facts/vents.html',
      },
    ],
  },
  {
    id: 'underwater-light-attenuation',
    title: 'Spectral Light Absorption & Ocean Depth Zones',
    subtitle: 'Why red disappears first and blue penetrates the mesopelagic realm',
    category: 'Physical Oceanography',
    depthZone: 'Epipelagic to Bathypelagic (0 – 4,000 m)',
    knowledgeStatus: 'Established Science',
    summary:
      'Water molecules selectively absorb longer-wavelength electromagnetic radiation (red and infrared) within the upper 10–15 meters while scattering shorter blue wavelengths deep into the water column.',
    explanation: [
      'According to the Beer-Lambert exponential attenuation law, irradiance at depth z follows I(λ, z) = I₀(λ) · exp(-K(λ) · z), where the diffuse attenuation coefficient K(λ) is roughly an order of magnitude higher for 650 nm red light than for 475 nm blue light in clear oceanic water.',
      'This optical physics explains why many deep-water shrimp and fishes appear bright red under artificial submersible lamps: in ambient blue mesopelagic light, red pigments absorb all available photons and render the animal invisibly black.',
    ],
    uncertaintyNotes:
      'Local coastal turbidity, dissolved organic matter, and phytoplankton chlorophyll shift peak transmission from blue (~475 nm) toward green (~530 nm), modeled here with idealized open-ocean vs. coastal coefficients.',
    interactiveDepthM: 250,
    relatedBiomeId: 'open-ocean',
    relatedSpeciesIds: ['humpback-anglerfish', 'vampire-squid', 'moon-jellyfish'],
    relatedExpeditionIds: ['mbari-canyon-rov'],
    references: [
      {
        title: 'Light in the Ocean',
        source: 'NOAA Ocean Exploration',
        url: 'https://oceanexplorer.noaa.gov/facts/light-in-ocean.html',
      },
    ],
  },
  {
    id: 'bioluminescence',
    title: 'Marine Bioluminescence',
    subtitle: 'Endogenous biochemical light in the twilight and midnight zones',
    category: 'Marine Biology',
    depthZone: 'Mesopelagic & Bathypelagic (200 – 4,000 m)',
    knowledgeStatus: 'Established Science',
    summary:
      'Bioluminescence—light produced when luciferin reacts with oxygen catalyzed by luciferase—is the dominant form of visual communication across the midwater ocean.',
    explanation: [
      'Most marine bioluminescence peaks near 470 nm (blue-green), matching both maximum seawater optical transmission and the visual sensitivity peak of deep-sea eyes.',
      'Organisms deploy light for four primary functions: counter-illumination camouflage (hatchetfish), predator distraction (vampire squid glowing mucus), prey attraction (anglerfish esca), and intraspecific signaling.',
    ],
    uncertaintyNotes:
      'The evolutionary frequency and ecological triggers of bioluminescent flashing in abyssal gelatinous fauna remain an active subject of low-light ROV camera research.',
    interactiveDepthM: 1200,
    relatedBiomeId: 'deep-sea',
    relatedSpeciesIds: ['humpback-anglerfish', 'vampire-squid'],
    relatedExpeditionIds: ['mbari-canyon-rov'],
    references: [
      {
        title: 'Bioluminescence in the Sea',
        source: 'MBARI',
        url: 'https://www.mbari.org/know-your-ocean/bioluminescence/',
      },
    ],
  },
  {
    id: 'thermohaline-circulation',
    title: 'Global Ocean Conveyor & Thermohaline Circulation',
    subtitle: 'Density-driven abyssal currents regulating planetary climate',
    category: 'Ocean Circulation',
    depthZone: 'Surface to Abyssal Basins (0 – 5,000 m)',
    knowledgeStatus: 'Active Research',
    summary:
      'Differences in seawater temperature (thermo) and salinity (haline) create dense polar water masses that sink into abyssal basins and drive global overturning circulation.',
    explanation: [
      'As warm surface currents such as the Gulf Stream flow poleward, evaporation and cooling increase seawater density until North Atlantic Deep Water sinks south of Greenland and Iceland.',
      'In the Southern Ocean, brine rejection during sea-ice formation generates ultra-dense Antarctic Bottom Water along the Weddell and Ross Sea shelves, ventilating the deepest abyssal plains of all oceans.',
    ],
    uncertaintyNotes:
      'How rapidly Greenland and Antarctic freshwater meltwater input may weaken Atlantic Meridional Overturning Circulation (AMOC) over this century is an active area of observational and climate modeling research.',
    interactiveDepthM: 150,
    relatedBiomeId: 'polar-ocean',
    relatedSpeciesIds: ['beluga-whale', 'antarctic-toothfish'],
    relatedExpeditionIds: ['bios-bats-timeseries', 'hausgarten-arctic-observatory'],
    references: [
      {
        title: 'The Global Conveyor Belt',
        source: 'NOAA National Ocean Service',
        url: 'https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor2.html',
      },
    ],
  },
  {
    id: 'coral-symbiosis',
    title: 'Coral–Zooxanthellae Symbiosis & Reef Calcification',
    subtitle: 'Solar-powered reef architecture built by tiny cnidarians',
    category: 'Coral Ecosystems',
    depthZone: 'Epipelagic Reef Zone (1 – 45 m)',
    knowledgeStatus: 'Established Science',
    summary:
      'Reef-building scleractinian corals thrive in nutrient-poor tropical seas by hosting photosynthetic dinoflagellates (Symbiodiniaceae) inside their endodermal cells.',
    explanation: [
      'Algal symbionts transfer up to 90% of their photosynthetically fixed carbon to the coral host, providing the metabolic energy needed to precipitate aragonite (CaCO₃) skeletons.',
      'Under prolonged thermal anomalies, excess reactive oxygen species disrupt algal photosynthesis, forcing the coral to expel its symbionts and exposing the stark white skeleton underneath—known as coral bleaching.',
    ],
    uncertaintyNotes:
      'Researchers are actively testing whether assisted gene flow and heat-tolerant Symbiodiniaceae clades can keep pace with projected warming trajectories.',
    interactiveDepthM: 14,
    relatedBiomeId: 'coral-reef',
    relatedSpeciesIds: ['clown-anemonefish', 'green-sea-turtle', 'reef-manta-ray'],
    relatedExpeditionIds: ['aims-reef-monitoring'],
    references: [
      {
        title: 'What is Coral Bleaching?',
        source: 'NOAA National Ocean Service',
        url: 'https://oceanservice.noaa.gov/facts/coral_bleach.html',
      },
    ],
  },
  {
    id: 'marine-snow-carbon-pump',
    title: 'The Biological Carbon Pump & Marine Snow',
    subtitle: 'How sinking organic detritus sequesters atmospheric carbon into the abyss',
    category: 'Ocean Biogeochemistry',
    depthZone: 'Epipelagic to Abyssal Seafloor (50 – 4,500 m)',
    knowledgeStatus: 'Active Research',
    summary:
      'Phytoplankton fix carbon dioxide in sunlit surface waters; when zooplankton fecal pellets, dead diatoms, and mucous aggregates sink as marine snow, a fraction reaches the deep ocean for centuries.',
    explanation: [
      'Diel vertical migration by mesopelagic fishes, krill, and copepods accelerates carbon export by feeding at the surface at night and respiring or excreting at 300–800 m depth by day.',
      'Deep-sea organisms such as the vampire squid specialize in intercepting this continuous slow snowfall of organic matter.',
    ],
    uncertaintyNotes:
      'Quantifying the exact attenuation curve of sinking particulate organic carbon across changing midwater microbial communities remains a priority of NASA EXPORTS and BGC-Argo missions.',
    interactiveDepthM: 800,
    relatedBiomeId: 'open-ocean',
    relatedSpeciesIds: ['vampire-squid', 'moon-jellyfish', 'humpback-whale'],
    relatedExpeditionIds: ['bios-bats-timeseries', 'mbari-canyon-rov'],
    references: [
      {
        title: 'NASA EXPORTS Ocean Carbon Export Science',
        source: 'NASA Earth Science',
        url: 'https://oceanexports.org/',
      },
    ],
  },
];

export const CONSERVATION_DATA: ConservationTopic[] = [
  {
    id: 'coral-bleaching',
    title: 'Thermal Stress & Coral Bleaching',
    severityLabel: 'High Ecological Urgency',
    summary:
      'Elevated sea surface temperatures disrupt the symbiosis between reef-building corals and photosynthetic algae, driving widespread mortality during severe marine heatwaves.',
    causes: [
      'Anthropogenic ocean warming increasing baseline sea temperatures and marine heatwave frequency.',
      'Compounding local stressors including terrestrial nutrient runoff and coastal sedimentation.',
    ],
    consequences: [
      'Loss of three-dimensional reef carbonate structure, reducing shelter for juvenile reef fishes.',
      'Decreased coastal wave attenuation protecting island and shoreline communities.',
    ],
    researchFindings: [
      'NOAA Coral Reef Watch confirmed the fourth global coral bleaching event beginning in 2023–2024.',
      'Long-term AIMS monitoring shows reefs can rebound over 8–12 years when thermal stress intervals remain infrequent.',
    ],
    mitigationEfforts: [
      'Rapid global greenhouse gas emissions reduction to stabilize ocean heat uptake.',
      'Local water-quality restoration and herbivorous fish protection to prevent algal overgrowth.',
    ],
    authoritativeOrgs: [
      { name: 'NOAA Coral Reef Watch', url: 'https://coralreefwatch.noaa.gov/' },
      { name: 'Australian Institute of Marine Science', url: 'https://www.aims.gov.au/' },
    ],
    sourceNote: 'Synthesized from NOAA Coral Reef Watch & AIMS Long-Term Monitoring Reports.',
  },
  {
    id: 'ocean-acidification',
    title: 'Ocean Acidification',
    severityLabel: 'Long-Term Chemical Shift',
    summary:
      'The ocean absorbs roughly a quarter of human CO₂ emissions, reacting with seawater to form carbonic acid and reducing carbonate ion availability for shell-building organisms.',
    causes: [
      'Atmospheric carbon dioxide dissolution into surface seawater forming carbonic acid (H₂CO₃).',
    ],
    consequences: [
      'Decreased aragonite and calcite saturation states, elevating metabolic costs for pteropods, oysters, and reef corals.',
      'Polar waters acidify faster due to higher CO₂ solubility in cold seawater.',
    ],
    researchFindings: [
      'Continuous time-series stations (BATS in the Atlantic, ALOHA in the Pacific) document an ~30% increase in surface hydrogen ion concentration since the pre-industrial era.',
    ],
    mitigationEfforts: [
      'Decarbonization paired with seagrass and kelp coastal buffering research.',
    ],
    authoritativeOrgs: [
      { name: 'NOAA Ocean Acidification Program', url: 'https://oceanacidification.noaa.gov/' },
      { name: 'GOA-ON Global Observing Network', url: 'https://www.goa-on.org/' },
    ],
    sourceNote: 'Verified against NOAA PMEL & BATS/ALOHA carbonate chemistry time series.',
  },
  {
    id: 'overfishing-bycatch',
    title: 'Overfishing & Pelagic Bycatch',
    severityLabel: 'Direct Biodiversity Pressure',
    summary:
      'Industrial fishing effort extending into high-seas corridors and deep continental slopes threatens slow-reproducing sharks, rays, tunas, and sea turtles.',
    causes: [
      'Unregulated high-seas longlining, bottom trawling on seamounts, and unselective gillnet gear.',
    ],
    consequences: [
      'Trophic cascades when apex and mesopredators such as oceanic sharks and rays are depleted.',
      'Physical destruction of slow-growing cold-water corals by bottom-contact fishing gear.',
    ],
    researchFindings: [
      'IUCN assessments indicate over one-third of chondrichthyan species (sharks, rays, chimaeras) face elevated extinction risk primarily from overfishing.',
    ],
    mitigationEfforts: [
      'Science-based Marine Protected Areas (MPAs), satellite AIS vessel monitoring, and circle-hook bycatch mitigation.',
    ],
    authoritativeOrgs: [
      { name: 'IUCN Shark Specialist Group', url: 'https://www.iucnssg.org/' },
      { name: 'FAO Fisheries & Aquaculture', url: 'https://www.fao.org/fishery/en' },
    ],
    sourceNote: 'Grounded in IUCN Red List Chondrichthyes assessments & FAO SOFIA reports.',
  },
  {
    id: 'marine-protected-areas',
    title: 'Marine Protected Areas & High-Seas Governance',
    severityLabel: 'Active Conservation Solution',
    summary:
      'Well-enforced no-take marine reserves restore fish biomass, protect migratory corridors, and bolster ecosystem resilience against climate shocks.',
    causes: [
      'International adoption of the 30x30 biodiversity target and the UN BBNJ High Seas Treaty.',
    ],
    consequences: [
      'Spillover of larval and adult fishes from protected reserves supports adjacent sustainable fisheries.',
    ],
    researchFindings: [
      'Meta-analyses show fully protected marine reserves consistently harbor higher fish biomass and larger predatory individuals than open-access waters.',
    ],
    mitigationEfforts: [
      'Expanding pelagic protection in the Eastern Tropical Pacific, Southern Ocean, and Central Indian Ocean.',
    ],
    authoritativeOrgs: [
      { name: 'Marine Conservation Institute (MPAtlas)', url: 'https://mpatlas.org/' },
      { name: 'UNESCO World Heritage Marine Programme', url: 'https://whc.unesco.org/en/marine-programme/' },
    ],
    sourceNote: 'Based on MPAtlas & UNESCO World Heritage Marine Programme documentation.',
  },
];
