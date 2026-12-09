import * as THREE from 'three';
import type { BiomeId } from '@/src/types/ocean';

export interface UnderwaterOpticsState {
  depthM: number;
  pressureAtm: number;
  redTransmittance: number;
  greenTransmittance: number;
  blueTransmittance: number;
  sunIntensity: number;
  causticsStrength: number;
  fogDensity: number;
  waterColor: THREE.Color;
  skyAmbientColor: THREE.Color;
  groundBounceColor: THREE.Color;
  sunLightColor: THREE.Color;
  zoneLabel: string;
}

const BIOME_OPTICS_PROFILE: Record<
  BiomeId,
  {
    kR: number;
    kG: number;
    kB: number;
    shallowTint: number;
    deepTint: number;
    baseFog: number;
    causticsScale: number;
  }
> = {
  'coral-reef': {
    kR: 0.28,
    kG: 0.048,
    kB: 0.022,
    shallowTint: 0x0e7490,
    deepTint: 0x082f49,
    baseFog: 0.017,
    causticsScale: 1.0,
  },
  'kelp-forest': {
    kR: 0.34,
    kG: 0.068,
    kB: 0.085,
    shallowTint: 0x115e59,
    deepTint: 0x052e2b,
    baseFog: 0.026,
    causticsScale: 0.65,
  },
  'open-ocean': {
    kR: 0.32,
    kG: 0.055,
    kB: 0.018,
    shallowTint: 0x0369a1,
    deepTint: 0x041326,
    baseFog: 0.014,
    causticsScale: 0.45,
  },
  'polar-ocean': {
    kR: 0.3,
    kG: 0.045,
    kB: 0.016,
    shallowTint: 0x1d4ed8,
    deepTint: 0x061428,
    baseFog: 0.016,
    causticsScale: 0.35,
  },
  'deep-sea': {
    kR: 0.36,
    kG: 0.08,
    kB: 0.03,
    shallowTint: 0x040b16,
    deepTint: 0x02050b,
    baseFog: 0.032,
    causticsScale: 0.0,
  },
};

const _shallow = new THREE.Color();
const _deep = new THREE.Color();
const _sunBase = new THREE.Color(0xfff7ed);
const _sunDeep = new THREE.Color(0x1d4ed8);

export function computeUnderwaterOptics(
  depthM: number,
  biomeId: BiomeId,
): UnderwaterOpticsState {
  const safeDepth = Math.max(0, depthM);
  const profile = BIOME_OPTICS_PROFILE[biomeId];

  // Beer-Lambert spectral attenuation
  const redTransmittance = Math.exp(-profile.kR * safeDepth);
  const greenTransmittance = Math.exp(-profile.kG * safeDepth);
  const blueTransmittance = Math.exp(-profile.kB * safeDepth);

  // Smooth depth normalization for atmospheric color blending
  const depthFactor =
    biomeId === 'deep-sea'
      ? Math.min(1, safeDepth / 1500)
      : Math.min(1, safeDepth / 180);

  _shallow.setHex(profile.shallowTint);
  _deep.setHex(profile.deepTint);

  const waterColor = _shallow.clone().lerp(_deep, depthFactor);

  // Sunlight drops sharply in twilight/midnight zones
  const solarFactor =
    biomeId === 'deep-sea' || safeDepth > 800
      ? 0.03
      : Math.max(0.08, Math.exp(-0.014 * safeDepth));

  const sunIntensity = biomeId === 'deep-sea' ? 0.14 : 0.25 + solarFactor * 2.15;

  const sunLightColor = _sunBase
    .clone()
    .setRGB(
      0.95 * (0.2 + 0.8 * redTransmittance),
      0.97 * (0.3 + 0.7 * greenTransmittance),
      1.0 * (0.45 + 0.55 * blueTransmittance),
    )
    .lerp(_sunDeep, depthFactor * 0.65);

  const skyAmbientColor = waterColor.clone().offsetHSL(0, 0.02, 0.14);
  const groundBounceColor = waterColor.clone().multiplyScalar(0.38);

  const causticsStrength =
    profile.causticsScale * Math.max(0, 1 - safeDepth / 65);

  const fogDensity =
    profile.baseFog + (biomeId === 'deep-sea' ? 0.008 : depthFactor * 0.012);

  let zoneLabel = 'Epipelagic (Sunlit Zone)';
  if (safeDepth >= 1000) zoneLabel = 'Bathypelagic (Midnight Zone)';
  else if (safeDepth >= 200) zoneLabel = 'Mesopelagic (Twilight Zone)';

  return {
    depthM: safeDepth,
    pressureAtm: Number((1 + safeDepth / 10).toFixed(1)),
    redTransmittance,
    greenTransmittance,
    blueTransmittance,
    sunIntensity,
    causticsStrength,
    fogDensity,
    waterColor,
    skyAmbientColor,
    groundBounceColor,
    sunLightColor,
    zoneLabel,
  };
}
