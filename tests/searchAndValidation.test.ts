import { describe, expect, it } from 'vitest';
import { OCEAN_BASINS, OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { EXPEDITIONS_DATA } from '@/src/data/expeditions/expeditionsData';
import { DISCOVERIES_DATA } from '@/src/data/discoveries/discoveriesData';
import { searchService } from '@/src/services/search/searchService';
import { MAX_UPLOAD_BYTES, validateMediaUpload } from '@/src/services/storage/storageService';

describe('Global ocean search & dataset integrity', () => {
  it('returns multi-entity results across species, locations, expeditions, and discoveries', async () => {
    const mariana = await searchService.search('Mariana');
    expect(mariana.some((item) => item.type === 'location')).toBe(true);
    expect(mariana.some((item) => item.type === 'expedition')).toBe(true);

    const shark = await searchService.search('Shark', 'species');
    expect(shark.length).toBeGreaterThan(0);
    expect(shark.every((item) => item.type === 'species')).toBe(true);
  });

  it('validates scientific datasets have valid coordinates, depth ranges, and attributions', () => {
    expect(OCEAN_BASINS).toHaveLength(5);
    expect(OCEAN_LOCATIONS.length).toBeGreaterThanOrEqual(8);
    expect(SPECIES_DATA.length).toBeGreaterThanOrEqual(15);
    expect(EXPEDITIONS_DATA.length).toBeGreaterThanOrEqual(5);
    expect(DISCOVERIES_DATA.length).toBeGreaterThanOrEqual(5);

    for (const loc of OCEAN_LOCATIONS) {
      expect(loc.coordinates.lat).toBeGreaterThanOrEqual(-90);
      expect(loc.coordinates.lat).toBeLessThanOrEqual(90);
      expect(loc.coordinates.lng).toBeGreaterThanOrEqual(-180);
      expect(loc.coordinates.lng).toBeLessThanOrEqual(180);
      expect(loc.depthRangeM[0]).toBeGreaterThanOrEqual(0);
      expect(loc.depthRangeM[1]).toBeGreaterThanOrEqual(loc.depthRangeM[0]);
    }

    for (const sp of SPECIES_DATA) {
      expect(sp.depthRangeM[0]).toBeLessThanOrEqual(sp.depthRangeM[1]);
      expect(sp.scientificName.trim().length).toBeGreaterThan(3);
      expect(sp.iucnReference.length).toBeGreaterThan(5);
    }
  });
});

describe('validateMediaUpload security checks', () => {
  it('accepts valid images, GLB models, and PDF field reports under size limits', () => {
    const glb = validateMediaUpload({
      name: 'reef_scan_01.glb',
      type: 'model/gltf-binary',
      size: 1024 * 500,
    });
    expect(glb.valid).toBe(true);

    const jpg = validateMediaUpload({
      name: 'hydrothermal vent photo!.jpg',
      type: 'image/jpeg',
      size: 204800,
    });
    expect(jpg.valid).toBe(true);
    expect(jpg.sanitizedName).toBe('hydrothermal_vent_photo_.jpg');
  });

  it('blocks executable, script, SVG, and oversized uploads', () => {
    const exe = validateMediaUpload({
      name: 'payload.exe',
      type: 'application/octet-stream',
      size: 1024,
    });
    expect(exe.valid).toBe(false);

    const svg = validateMediaUpload({
      name: 'xss.svg',
      type: 'image/svg+xml',
      size: 512,
    });
    expect(svg.valid).toBe(false);

    const html = validateMediaUpload({
      name: 'phish.html',
      type: 'text/html',
      size: 512,
    });
    expect(html.valid).toBe(false);

    const huge = validateMediaUpload({
      name: 'survey.pdf',
      type: 'application/pdf',
      size: MAX_UPLOAD_BYTES + 1,
    });
    expect(huge.valid).toBe(false);
  });
});
