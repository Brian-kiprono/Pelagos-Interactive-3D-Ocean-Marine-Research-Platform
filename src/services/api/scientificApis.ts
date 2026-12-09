import { z } from 'zod';
import { BRAND_CONFIG } from '@/src/app/config/brand.config';

const cache = new Map<string, { expiresAt: number; value: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchWithCacheAndTimeout<T>(
  cacheKey: string,
  url: string,
  schema: z.ZodType<T>,
  timeoutMs = 7000,
): Promise<{ ok: true; data: T; fromCache: boolean } | { ok: false; error: string }> {
  const now = Date.now();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return { ok: true, data: cached.value as T, fromCache: true };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.status === 429) {
      return { ok: false, error: 'Rate limit reached on public scientific endpoint.' };
    }
    if (!res.ok) {
      return { ok: false, error: `Endpoint responded with HTTP ${res.status}.` };
    }

    const raw: unknown = await res.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: 'Response validation failed against expected scientific schema.' };
    }

    cache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, value: parsed.data });
    return { ok: true, data: parsed.data, fromCache: false };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Scientific API request timed out.'
        : 'Unable to reach public scientific endpoint (offline or CORS-restricted).';
    return { ok: false, error: message };
  }
}

const ObisOccurrenceSchema = z.object({
  total: z.number().nonnegative(),
  results: z
    .array(
      z.object({
        decimalLatitude: z.number().optional(),
        decimalLongitude: z.number().optional(),
        depth: z.number().nullable().optional(),
        eventDate: z.string().nullable().optional(),
        institutionCode: z.string().nullable().optional(),
      }),
    )
    .optional(),
});

export interface ObisSummary {
  totalRecords: number;
  sampleInstitution: string | null;
  sampleDepthM: number | null;
  fetchedAt: string;
  sourceName: string;
  sourceUrl: string;
  fromCache: boolean;
}

export async function fetchObisSpeciesSummary(
  taxonId: number,
): Promise<{ ok: true; data: ObisSummary } | { ok: false; error: string }> {
  const safeTaxon = Math.max(1, Math.floor(taxonId));
  const url = `${BRAND_CONFIG.apis.obisBase}/occurrence?taxonid=${safeTaxon}&size=1`;
  const result = await fetchWithCacheAndTimeout(`obis:${safeTaxon}`, url, ObisOccurrenceSchema);

  if (!result.ok) {
    return result;
  }

  const first = result.data.results?.[0];
  return {
    ok: true,
    data: {
      totalRecords: result.data.total,
      sampleInstitution: first?.institutionCode ?? null,
      sampleDepthM: typeof first?.depth === 'number' ? first.depth : null,
      fetchedAt: new Date().toISOString(),
      sourceName: 'Ocean Biodiversity Information System (OBIS v3)',
      sourceUrl: `https://obis.org/taxon/${safeTaxon}`,
      fromCache: result.fromCache,
    },
  };
}

const GbifMatchSchema = z.object({
  usageKey: z.number().optional(),
  scientificName: z.string().optional(),
  canonicalName: z.string().optional(),
  status: z.string().optional(),
  rank: z.string().optional(),
  confidence: z.number().optional(),
});

export interface GbifSummary {
  usageKey: number | null;
  canonicalName: string | null;
  taxonomicStatus: string | null;
  confidence: number | null;
  sourceUrl: string;
  fromCache: boolean;
}

export async function fetchGbifTaxonVerification(
  scientificName: string,
): Promise<{ ok: true; data: GbifSummary } | { ok: false; error: string }> {
  const encoded = encodeURIComponent(scientificName.trim());
  const url = `${BRAND_CONFIG.apis.gbifBase}/species/match?name=${encoded}`;
  const result = await fetchWithCacheAndTimeout(`gbif:${encoded}`, url, GbifMatchSchema);

  if (!result.ok) {
    return result;
  }

  const key = result.data.usageKey ?? null;
  return {
    ok: true,
    data: {
      usageKey: key,
      canonicalName: result.data.canonicalName ?? null,
      taxonomicStatus: result.data.status ?? null,
      confidence: result.data.confidence ?? null,
      sourceUrl: key ? `https://www.gbif.org/species/${key}` : 'https://www.gbif.org/',
      fromCache: result.fromCache,
    },
  };
}

const OpenMeteoMarineSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  current: z
    .object({
      time: z.string().optional(),
      wave_height: z.number().nullable().optional(),
      wave_period: z.number().nullable().optional(),
      sea_surface_temperature: z.number().nullable().optional(),
    })
    .optional(),
});

export interface LiveMarineConditions {
  latitude: number;
  longitude: number;
  waveHeightM: number | null;
  wavePeriodS: number | null;
  seaSurfaceTempC: number | null;
  observedAt: string;
  sourceName: string;
  limitations: string;
  fromCache: boolean;
}

export async function fetchLiveMarineConditions(
  lat: number,
  lng: number,
): Promise<{ ok: true; data: LiveMarineConditions } | { ok: false; error: string }> {
  const clampedLat = Math.max(-85, Math.min(85, Number(lat.toFixed(2))));
  const clampedLng = Math.max(-180, Math.min(180, Number(lng.toFixed(2))));
  const url = `${BRAND_CONFIG.apis.openMeteoMarineBase}/marine?latitude=${clampedLat}&longitude=${clampedLng}&current=wave_height,wave_period,sea_surface_temperature`;
  const result = await fetchWithCacheAndTimeout(
    `marine:${clampedLat}:${clampedLng}`,
    url,
    OpenMeteoMarineSchema,
  );

  if (!result.ok) {
    return result;
  }

  return {
    ok: true,
    data: {
      latitude: result.data.latitude,
      longitude: result.data.longitude,
      waveHeightM: result.data.current?.wave_height ?? null,
      wavePeriodS: result.data.current?.wave_period ?? null,
      seaSurfaceTempC: result.data.current?.sea_surface_temperature ?? null,
      observedAt: result.data.current?.time ?? new Date().toISOString(),
      sourceName: 'Open-Meteo Marine Forecast Model (Copernicus / NOAA WaveWatch III)',
      limitations: 'Gridded surface forecast/reanalysis value; coastal bays or sea-ice zones may return null.',
      fromCache: result.fromCache,
    },
  };
}
