import type { BiomeId, SavedCollectionState } from '@/src/types/ocean';

export interface IDatabaseService {
  getCollection(userId?: string): Promise<SavedCollectionState>;
  toggleSpeciesBookmark(speciesId: string, userId?: string): Promise<SavedCollectionState>;
  toggleExpeditionBookmark(expeditionId: string, userId?: string): Promise<SavedCollectionState>;
  toggleDiscoveryBookmark(discoveryId: string, userId?: string): Promise<SavedCollectionState>;
  toggleLocationBookmark(locationId: string, userId?: string): Promise<SavedCollectionState>;
  recordDiveHistory(
    entry: { biomeId: BiomeId; locationName: string; maxDepthReachedM: number },
    userId?: string,
  ): Promise<SavedCollectionState>;
}

const DEFAULT_COLLECTION: SavedCollectionState = {
  speciesIds: ['green-sea-turtle', 'humpback-anglerfish'],
  discoveryIds: ['hydrothermal-vents'],
  expeditionIds: ['alvin-galapagos-1977'],
  locationIds: ['mariana-trench'],
  explorationHistory: [],
};

const STORAGE_KEY_PREFIX = 'pelagos.vault.v1.';

class LocalDatabaseService implements IDatabaseService {
  private getKey(userId?: string): string {
    return `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;
  }

  private load(userId?: string): SavedCollectionState {
    try {
      const raw = window.localStorage.getItem(this.getKey(userId));
      if (!raw) return { ...DEFAULT_COLLECTION, explorationHistory: [] };
      const parsed = JSON.parse(raw) as Partial<SavedCollectionState>;
      return {
        speciesIds: Array.isArray(parsed.speciesIds) ? parsed.speciesIds : [],
        discoveryIds: Array.isArray(parsed.discoveryIds) ? parsed.discoveryIds : [],
        expeditionIds: Array.isArray(parsed.expeditionIds) ? parsed.expeditionIds : [],
        locationIds: Array.isArray(parsed.locationIds) ? parsed.locationIds : [],
        explorationHistory: Array.isArray(parsed.explorationHistory)
          ? parsed.explorationHistory
          : [],
      };
    } catch {
      return { ...DEFAULT_COLLECTION, explorationHistory: [] };
    }
  }

  private save(state: SavedCollectionState, userId?: string): SavedCollectionState {
    try {
      window.localStorage.setItem(this.getKey(userId), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
    return state;
  }

  async getCollection(userId?: string): Promise<SavedCollectionState> {
    return this.load(userId);
  }

  private toggleItem(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((item) => item !== id) : [id, ...list];
  }

  async toggleSpeciesBookmark(speciesId: string, userId?: string): Promise<SavedCollectionState> {
    const state = this.load(userId);
    state.speciesIds = this.toggleItem(state.speciesIds, speciesId);
    return this.save(state, userId);
  }

  async toggleExpeditionBookmark(
    expeditionId: string,
    userId?: string,
  ): Promise<SavedCollectionState> {
    const state = this.load(userId);
    state.expeditionIds = this.toggleItem(state.expeditionIds, expeditionId);
    return this.save(state, userId);
  }

  async toggleDiscoveryBookmark(
    discoveryId: string,
    userId?: string,
  ): Promise<SavedCollectionState> {
    const state = this.load(userId);
    state.discoveryIds = this.toggleItem(state.discoveryIds, discoveryId);
    return this.save(state, userId);
  }

  async toggleLocationBookmark(
    locationId: string,
    userId?: string,
  ): Promise<SavedCollectionState> {
    const state = this.load(userId);
    state.locationIds = this.toggleItem(state.locationIds, locationId);
    return this.save(state, userId);
  }

  async recordDiveHistory(
    entry: { biomeId: BiomeId; locationName: string; maxDepthReachedM: number },
    userId?: string,
  ): Promise<SavedCollectionState> {
    const state = this.load(userId);
    const next = [
      { ...entry, timestamp: new Date().toISOString() },
      ...state.explorationHistory.slice(0, 19),
    ];
    state.explorationHistory = next;
    return this.save(state, userId);
  }
}

export const databaseService: IDatabaseService = new LocalDatabaseService();
