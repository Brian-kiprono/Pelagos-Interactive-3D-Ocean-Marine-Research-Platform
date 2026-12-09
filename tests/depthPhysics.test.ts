import { describe, expect, it } from 'vitest';
import { computeUnderwaterOptics } from '@/src/scene/core/depthPhysics';

describe('computeUnderwaterOptics (Beer-Lambert spectral attenuation)', () => {
  it('attenuates red wavelengths significantly faster than blue in epipelagic water', () => {
    const shallow = computeUnderwaterOptics(2, 'coral-reef');
    const mid = computeUnderwaterOptics(25, 'coral-reef');

    expect(mid.redTransmittance).toBeLessThan(mid.greenTransmittance);
    expect(mid.greenTransmittance).toBeLessThan(mid.blueTransmittance);
    expect(mid.redTransmittance).toBeLessThan(shallow.redTransmittance);
  });

  it('computes hydrostatic pressure accurately (~1 atm at surface + 1 atm per 10 m)', () => {
    expect(computeUnderwaterOptics(0, 'open-ocean').pressureAtm).toBe(1);
    expect(computeUnderwaterOptics(100, 'open-ocean').pressureAtm).toBe(11);
    expect(computeUnderwaterOptics(2200, 'deep-sea').pressureAtm).toBe(221);
  });

  it('classifies ocean depth zones and removes caustics in deep water', () => {
    const epi = computeUnderwaterOptics(15, 'coral-reef');
    const meso = computeUnderwaterOptics(320, 'open-ocean');
    const bathy = computeUnderwaterOptics(2200, 'deep-sea');

    expect(epi.zoneLabel).toContain('Epipelagic');
    expect(epi.causticsStrength).toBeGreaterThan(0);

    expect(meso.zoneLabel).toContain('Mesopelagic');
    expect(meso.causticsStrength).toBe(0);

    expect(bathy.zoneLabel).toContain('Bathypelagic');
    expect(bathy.causticsStrength).toBe(0);
  });

  it('clamps negative depths safely to surface', () => {
    const clamped = computeUnderwaterOptics(-50, 'polar-ocean');
    expect(clamped.depthM).toBe(0);
    expect(clamped.pressureAtm).toBe(1);
  });
});
