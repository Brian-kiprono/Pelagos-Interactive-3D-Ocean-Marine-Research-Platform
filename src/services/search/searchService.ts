import { BIOMES, OCEAN_BASINS, OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { EXPEDITIONS_DATA } from '@/src/data/expeditions/expeditionsData';
import { DISCOVERIES_DATA } from '@/src/data/discoveries/discoveriesData';

export type SearchResultType =
  | 'species'
  | 'location'
  | 'ocean'
  | 'expedition'
  | 'discovery'
  | 'biome';

export interface SearchResultItem {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  oceanTag?: string;
  summary: string;
}

export interface ISearchService {
  search(query: string, typeFilter?: SearchResultType | 'all'): Promise<SearchResultItem[]>;
  getSuggestions(): string[];
}

class LocalSearchService implements ISearchService {
  getSuggestions(): string[] {
    return [
      'Mariana Trench',
      'Manta Ray',
      'Hydrothermal Vents',
      'Great Barrier Reef',
      'Bioluminescence',
      'Monterey Canyon',
      'Humpback Whale',
      'Arctic Ocean',
    ];
  }

  async search(
    rawQuery: string,
    typeFilter: SearchResultType | 'all' = 'all',
  ): Promise<SearchResultItem[]> {
    const q = rawQuery.trim().toLowerCase();
    const results: SearchResultItem[] = [];

    if (typeFilter === 'all' || typeFilter === 'species') {
      for (const sp of SPECIES_DATA) {
        if (
          !q ||
          sp.commonName.toLowerCase().includes(q) ||
          sp.scientificName.toLowerCase().includes(q) ||
          sp.group.toLowerCase().includes(q) ||
          sp.habitat.toLowerCase().includes(q) ||
          sp.oceans.some((o) => o.includes(q))
        ) {
          results.push({
            id: sp.id,
            type: 'species',
            title: sp.commonName,
            subtitle: `${sp.scientificName} · ${sp.group}`,
            oceanTag: sp.oceans.join(', '),
            summary: sp.description,
          });
        }
      }
    }

    if (typeFilter === 'all' || typeFilter === 'location') {
      for (const loc of OCEAN_LOCATIONS) {
        if (
          !q ||
          loc.name.toLowerCase().includes(q) ||
          loc.region.toLowerCase().includes(q) ||
          loc.countryOrTerritory.toLowerCase().includes(q) ||
          loc.oceanId.includes(q) ||
          loc.biomeId.includes(q)
        ) {
          results.push({
            id: loc.id,
            type: 'location',
            title: loc.name,
            subtitle: `${loc.region} · ${loc.countryOrTerritory}`,
            oceanTag: loc.oceanId,
            summary: loc.summary,
          });
        }
      }
    }

    if (typeFilter === 'all' || typeFilter === 'ocean') {
      for (const basin of OCEAN_BASINS) {
        if (
          !q ||
          basin.name.toLowerCase().includes(q) ||
          basin.maxDepthFeature.toLowerCase().includes(q) ||
          basin.keyEcosystems.some((e) => e.toLowerCase().includes(q))
        ) {
          results.push({
            id: basin.id,
            type: 'ocean',
            title: basin.name,
            subtitle: `Mean depth ${basin.averageDepthM.toLocaleString()} m · Max ${basin.maxDepthM.toLocaleString()} m`,
            summary: basin.summary,
          });
        }
      }
    }

    if (typeFilter === 'all' || typeFilter === 'expedition') {
      for (const exp of EXPEDITIONS_DATA) {
        if (
          !q ||
          exp.title.toLowerCase().includes(q) ||
          exp.category.toLowerCase().includes(q) ||
          exp.locationName.toLowerCase().includes(q) ||
          exp.institution.toLowerCase().includes(q)
        ) {
          results.push({
            id: exp.id,
            type: 'expedition',
            title: exp.title,
            subtitle: `${exp.category} · ${exp.dateRange}`,
            oceanTag: exp.oceanId,
            summary: exp.objective,
          });
        }
      }
    }

    if (typeFilter === 'all' || typeFilter === 'discovery') {
      for (const disc of DISCOVERIES_DATA) {
        if (
          !q ||
          disc.title.toLowerCase().includes(q) ||
          disc.category.toLowerCase().includes(q) ||
          disc.summary.toLowerCase().includes(q)
        ) {
          results.push({
            id: disc.id,
            type: 'discovery',
            title: disc.title,
            subtitle: `${disc.category} · ${disc.depthZone}`,
            summary: disc.summary,
          });
        }
      }
    }

    if (typeFilter === 'all' || typeFilter === 'biome') {
      for (const biome of Object.values(BIOMES)) {
        if (
          !q ||
          biome.name.toLowerCase().includes(q) ||
          biome.zoneName.toLowerCase().includes(q) ||
          biome.summary.toLowerCase().includes(q)
        ) {
          results.push({
            id: biome.id,
            type: 'biome',
            title: biome.name,
            subtitle: `${biome.zoneName} · ${biome.minDepthM}–${biome.maxDepthM} m`,
            summary: biome.summary,
          });
        }
      }
    }

    return results.slice(0, 30);
  }
}

export const searchService: ISearchService = new LocalSearchService();
