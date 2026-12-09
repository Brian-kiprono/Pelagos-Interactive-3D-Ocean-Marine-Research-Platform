import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { latLngToVector3 } from '@/src/scene/globe/GlobeEngine';

describe('latLngToVector3 spherical projection', () => {
  it('places points on the sphere at the requested radius', () => {
    const r = 2.0;
    const samples: Array<[number, number]> = [
      [0, 0],
      [90, 0],
      [-90, 0],
      [11.373, 142.591], // Challenger Deep
      [-18.287, 147.699], // Great Barrier Reef
      [36.8, -121.95], // Monterey Canyon
    ];

    for (const [lat, lng] of samples) {
      const v = latLngToVector3(lat, lng, r);
      expect(v.length()).toBeCloseTo(r, 5);
    }
  });

  it('places the North Pole at +Y and South Pole at -Y', () => {
    const north = latLngToVector3(90, 0, 2.0, new THREE.Vector3());
    const south = latLngToVector3(-90, 0, 2.0, new THREE.Vector3());

    expect(north.y).toBeCloseTo(2.0, 5);
    expect(Math.hypot(north.x, north.z)).toBeCloseTo(0, 5);

    expect(south.y).toBeCloseTo(-2.0, 5);
    expect(Math.hypot(south.x, south.z)).toBeCloseTo(0, 5);
  });

  it('keeps equatorial coordinates on the y = 0 plane', () => {
    const eq = latLngToVector3(0, -90.5, 2.0);
    expect(eq.y).toBeCloseTo(0, 5);
  });
});
