import * as THREE from 'three';

/**
 * Simplified real-world continental outline polygons (lng, lat) for procedural
 * equirectangular Earth globe rendering without external texture dependencies.
 */
const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66], [-160, 71], [-135, 69], [-125, 72], [-95, 74], [-78, 70],
    [-64, 62], [-54, 52], [-66, 44], [-75, 36], [-81, 25], [-83, 30],
    [-90, 29], [-97, 26], [-96, 19], [-87, 21], [-84, 10], [-78, 8],
    [-85, 11], [-94, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 41],
    [-125, 49], [-136, 58], [-152, 60], [-165, 55], [-168, 66],
  ],
  // Greenland
  [
    [-56, 68], [-50, 76], [-22, 82], [-18, 74], [-35, 66], [-44, 60], [-52, 63], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-39, -15],
    [-41, -22], [-48, -28], [-54, -34], [-62, -40], [-67, -46], [-68, -54],
    [-74, -52], [-73, -42], [-71, -30], [-71, -18], [-81, -5], [-78, 9],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 55],
    [10, 58], [5, 61], [15, 69], [28, 71], [42, 67], [58, 68],
    [55, 52], [42, 44], [29, 41], [23, 37], [16, 38], [12, 43],
    [5, 43], [-5, 36], [-9, 37],
  ],
  // UK & Ireland
  [[-6, 50], [-5, 58], [1, 57], [1, 51], [-6, 50]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32],
    [33, 31], [43, 12], [51, 12], [41, -2], [40, -14], [35, -24],
    [28, -33], [18, -35], [14, -22], [12, -12], [9, 4], [2, 6],
    [-8, 5], [-16, 11], [-17, 15],
  ],
  // Madagascar
  [[44, -25], [47, -14], [50, -15], [47, -25], [44, -25]],
  // Asia
  [
    [29, 41], [36, 36], [35, 29], [43, 13], [59, 22], [56, 26],
    [62, 25], [68, 23], [77, 8], [85, 19], [92, 22], [99, 14],
    [104, 2], [104, 10], [109, 13], [108, 21], [121, 24], [122, 31],
    [120, 38], [128, 35], [130, 42], [141, 52], [162, 60], [176, 66],
    [168, 70], [130, 73], [104, 77], [75, 73], [58, 68], [50, 52],
    [40, 45], [29, 41],
  ],
  // Japan & Maritime SE Asia islands
  [[130, 31], [136, 34], [141, 39], [145, 44], [139, 40], [132, 34], [130, 31]],
  [[96, 5], [105, -6], [114, -8], [106, -1], [96, 5]],
  [[109, 1], [118, 5], [116, -3], [109, -2], [109, 1]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -15], [142, -11],
    [146, -18], [153, -27], [150, -37], [140, -38], [132, -32],
    [121, -34], [115, -34], [113, -26], [114, -22],
  ],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [173, -43], [167, -46]],
  // Antarctica
  [
    [-180, -72], [-140, -74], [-100, -72], [-63, -64], [-55, -67],
    [-30, -74], [10, -70], [60, -68], [100, -66], [145, -67],
    [172, -73], [180, -72], [180, -90], [-180, -90], [-180, -72],
  ],
];

export function buildEarthTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 2048;
  const height = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d')!;

  // Base deep abyssal ocean gradient by latitude
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0f2847');
  oceanGrad.addColorStop(0.25, '#072242');
  oceanGrad.addColorStop(0.5, '#062b52');
  oceanGrad.addColorStop(0.75, '#072242');
  oceanGrad.addColorStop(1, '#102744');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle bathymetric ridge & trench shading
  const drawBathymetryFeature = (
    lng: number,
    lat: number,
    radiusPx: number,
    color: string,
  ) => {
    const x = ((lng + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, radiusPx);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radiusPx, 0, Math.PI * 2);
    ctx.fill();
  };

  // Mid-Atlantic Ridge highlight & Pacific trenches
  for (let lat = -50; lat <= 60; lat += 6) {
    const lng = -30 + Math.sin(lat * 0.08) * 10;
    drawBathymetryFeature(lng, lat, 75, 'rgba(20, 88, 130, 0.22)');
  }
  drawBathymetryFeature(142.6, 11.4, 90, 'rgba(2, 10, 24, 0.72)'); // Mariana
  drawBathymetryFeature(-66.5, 19.7, 70, 'rgba(2, 10, 24, 0.65)'); // Puerto Rico Trench
  drawBathymetryFeature(110, -10, 80, 'rgba(2, 10, 24, 0.55)'); // Java Trench

  // Ocean specular roughness base (smoother water = darker roughness)
  rctx.fillStyle = '#525252';
  rctx.fillRect(0, 0, width, height);

  const project = (lng: number, lat: number): [number, number] => [
    ((lng + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  // Continental shelf halo before drawing landmasses
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const poly of CONTINENT_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lng, lat], i) => {
      const [x, y] = project(lng, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(24, 128, 165, 0.34)';
    ctx.lineWidth = 22;
    ctx.stroke();
  }
  ctx.restore();

  // Draw landmasses + rough matte land values
  CONTINENT_POLYGONS.forEach((poly, idx) => {
    const isPolar = idx === 1 || idx === 13;
    ctx.beginPath();
    rctx.beginPath();
    poly.forEach(([lng, lat], i) => {
      const [x, y] = project(lng, lat);
      if (i === 0) {
        ctx.moveTo(x, y);
        rctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        rctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    rctx.closePath();

    ctx.fillStyle = isPolar ? '#cbd5e1' : '#243546';
    ctx.fill();
    ctx.strokeStyle = isPolar ? '#94a3b8' : '#3d5a73';
    ctx.lineWidth = 2;
    ctx.stroke();

    rctx.fillStyle = '#e5e5e5';
    rctx.fill();
  });

  // Subtle lat/lng scientific graticule
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let lng = -150; lng <= 150; lng += 30) {
    const [x] = project(lng, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = project(0, lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.wrapS = THREE.RepeatWrapping;

  return { colorMap, roughnessMap };
}

export function createParticleSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(220,245,255,0.75)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSandSeafloorTexture(maxAnisotropy: number, baseHex: string, rippleHex: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = rippleHex;
  ctx.lineWidth = 4;
  for (let y = 0; y < size; y += 16) {
    ctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const waveY = y + Math.sin((x / size) * Math.PI * 4 + y * 0.05) * 4;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.anisotropy = maxAnisotropy;
  return tex;
}
