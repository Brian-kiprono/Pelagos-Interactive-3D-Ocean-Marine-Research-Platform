import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { QUALITY_PRESETS, type QualityTier } from '@/src/app/config/brand.config';
import type { BiomeId } from '@/src/types/ocean';
import { BIOMES } from '@/src/data/oceans/oceansData';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { computeUnderwaterOptics, type UnderwaterOpticsState } from '@/src/scene/core/depthPhysics';
import {
  createParticleSpriteTexture,
  createSandSeafloorTexture,
} from '@/src/scene/core/proceduralTextures';
import {
  createStudioRenderer,
  disposeSceneGraph,
  scheduleSoftwareGlAfterDraw,
  type StudioRendererBundle,
} from '@/src/scene/core/rendererFactory';
import { createAnimalRig, type AnimatedAnimalRig } from '@/src/scene/animals/animalFactory';

export interface UnderwaterPoi {
  id: string;
  title: string;
  category: string;
  summary: string;
  depthNote: string;
  position: THREE.Vector3;
}

export interface SwimmingCreatureInstance {
  speciesId: string;
  rig: AnimatedAnimalRig;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
  baseY: number;
  bobAmp: number;
  speed: number;
  phase: number;
  hitProxy: THREE.Mesh;
}

export interface UnderwaterInspectEvent {
  kind: 'species' | 'poi';
  id: string;
  title: string;
  subtitle: string;
  summary: string;
}

export interface UnderwaterCallbacks {
  onOpticsChange?: (optics: UnderwaterOpticsState) => void;
  onInspect?: (item: UnderwaterInspectEvent) => void;
}

export function groundHeightAt(x: number, z: number, biomeId: BiomeId): number {
  if (biomeId === 'open-ocean') return -38;
  const dist = Math.sqrt(x * x + z * z);
  const ridge = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 1.4;
  const detail = Math.sin(x * 0.42 + z * 0.31) * 0.45;
  if (biomeId === 'deep-sea') {
    return -13.5 + ridge * 1.8 + detail + Math.max(0, (dist - 22) * 0.15);
  }
  if (biomeId === 'kelp-forest') {
    return -13.0 + ridge * 1.3 + detail;
  }
  return -11.5 + ridge + detail;
}

const BIOME_POIS: Record<BiomeId, Array<Omit<UnderwaterPoi, 'position'> & { x: number; z: number; yOffset: number }>> = {
  'coral-reef': [
    {
      id: 'poi-reef-transect',
      title: '50 m Phototransect Marker',
      category: 'AIMS Monitoring Protocol',
      summary: 'Fixed benthic transect line used to quantify live Acropora vs. Porites coral cover and bleaching recovery over multi-year intervals.',
      depthNote: 'Reef slope · 12–16 m',
      x: 5,
      z: -4,
      yOffset: 1.4,
    },
    {
      id: 'poi-cleaning-station',
      title: 'Manta Cleaning Station Bommie',
      category: 'Ecological Interaction',
      summary: 'Prominent coral head where cleaner wrasses remove ectoparasites from visiting Reef Manta Rays and Green Sea Turtles.',
      depthNote: 'Outer reef edge · 15 m',
      x: -10,
      z: 6,
      yOffset: 1.6,
    },
  ],
  'kelp-forest': [
    {
      id: 'poi-kelp-par',
      title: 'Canopy PAR Irradiance Logger',
      category: 'Optical Oceanography',
      summary: 'Measures Photosynthetically Active Radiation attenuation through dense Macrocystis pyrifera fronds across tidal cycles.',
      depthNote: 'Mid-canopy · 14 m',
      x: 4,
      z: 5,
      yOffset: 2.0,
    },
    {
      id: 'poi-upwelling-sensor',
      title: 'Canyon Upwelling CTD Mooring',
      category: 'Coastal Circulation',
      summary: 'Logs cold, nitrate-rich deep water surging from the submarine canyon onto the rocky kelp shelf.',
      depthNote: 'Rocky holdfast zone · 22 m',
      x: -9,
      z: -6,
      yOffset: 1.5,
    },
  ],
  'open-ocean': [
    {
      id: 'poi-argo-float',
      title: 'BGC-Argo Profiling Float',
      category: 'Autonomous Telemetry',
      summary: 'Drifts with midwater currents and profiles temperature, salinity, oxygen, pH, and chlorophyll from 2,000 m to the surface.',
      depthNote: 'Pelagic water column · 0–2,000 m',
      x: 7,
      z: -5,
      yOffset: 0,
    },
    {
      id: 'poi-hydrophone',
      title: 'Passive Cetacean Hydrophone',
      category: 'Bioacoustics',
      summary: 'Captures low-frequency baleen whale vocalizations and mesopelagic acoustic scattering layer migrations.',
      depthNote: 'SOFAR corridor · 45 m',
      x: -8,
      z: 7,
      yOffset: -2,
    },
  ],
  'polar-ocean': [
    {
      id: 'poi-ice-keel',
      title: 'Sub-Ice Brine Channel Keel',
      category: 'Cryopelagic Ecology',
      summary: 'Underside of multi-year sea ice hosting sympagic ice-algae mats that feed overwintering polar krill and Arctic cod.',
      depthNote: 'Ice-water interface · 6–12 m',
      x: -6,
      z: -4,
      yOffset: 3.5,
    },
    {
      id: 'poi-polar-mooring',
      title: 'HAUSGARTEN Acoustic & Ice-Draft Sensor',
      category: 'Polar Observatory',
      summary: 'Upward-looking sonar monitoring sea-ice thickness and polar cetacean passage through Fram Strait.',
      depthNote: 'Shelf slope · 35 m',
      x: 8,
      z: 6,
      yOffset: 1.5,
    },
  ],
  'deep-sea': [
    {
      id: 'poi-black-smoker',
      title: 'Hydrothermal Black Smoker Vent',
      category: 'Chemosynthetic Geology',
      summary: 'Superheated (>350 °C) mineral-laden fluid precipitates metal sulfide chimneys, sustaining chemosynthetic sulfur-oxidizing bacteria.',
      depthNote: 'Spreading axis · 2,500 m',
      x: 0,
      z: -2,
      yOffset: 2.2,
    },
    {
      id: 'poi-benthic-lander',
      title: 'Autonomous Hadal Lander Camera',
      category: 'Deep-Sea Instrumentation',
      summary: 'Free-fall titanium frame carrying low-light 4K cameras and respirometers to observe abyssal scavengers undisturbed.',
      depthNote: 'Basalt flank · 2,520 m',
      x: 9,
      z: 5,
      yOffset: 1.4,
    },
  ],
};

export class UnderwaterEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private bundle: StudioRendererBundle;
  private controls: OrbitControls;
  private biomeId: BiomeId;
  private qualityTier: QualityTier;
  private depthM: number;
  private callbacks: UnderwaterCallbacks;

  private biomeGroup = new THREE.Group();
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private camHeadlamp!: THREE.SpotLight;
  private fog!: THREE.FogExp2;

  private shaderUniforms: Array<{ time: { value: number }; causticStrength?: { value: number } }> = [];
  private lightRays: THREE.Mesh[] = [];
  private particles!: THREE.Points;
  private plumeParticles: THREE.Points | null = null;
  private creatures: SwimmingCreatureInstance[] = [];
  private fishSchoolMesh: THREE.InstancedMesh | null = null;
  private fishSchoolData: Array<{
    angle: number;
    radius: number;
    y: number;
    speed: number;
    phase: number;
  }> = [];
  private clickableProxies: THREE.Mesh[] = [];
  private poiRings: THREE.Mesh[] = [];

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private keys = new Set<string>();
  private touchMoveInput = { forward: 0, strafe: 0, vertical: 0 };

  private disposed = false;
  private frameId = 0;
  private timerId = 0;
  private clock = new THREE.Clock();

  private readonly _mat4 = new THREE.Matrix4();
  private readonly _pos = new THREE.Vector3();
  private readonly _quat = new THREE.Quaternion();
  private readonly _scale = new THREE.Vector3(1, 1, 1);
  private readonly _forward = new THREE.Vector3();
  private readonly _right = new THREE.Vector3();
  private readonly _moveDelta = new THREE.Vector3();
  private readonly _up = new THREE.Vector3(0, 1, 0);

  constructor(
    container: HTMLElement,
    biomeId: BiomeId,
    initialDepthM: number,
    qualityTier: QualityTier,
    callbacks: UnderwaterCallbacks,
  ) {
    this.container = container;
    this.biomeId = biomeId;
    this.depthM = initialDepthM;
    this.qualityTier = qualityTier;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x062038, 0.018);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x062038);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 600;
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.2, 160);
    this.camera.position.set(0, -3.5, 16);

    this.bundle = createStudioRenderer(container, qualityTier, this.scene);

    this.controls = new OrbitControls(this.camera, this.bundle.renderer.domElement);
    this.controls.enableDamping = !this.bundle.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 32.0;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.minPolarAngle = Math.PI * 0.12;
    this.controls.target.set(0, -5.5, 0);

    this.setupLights();
    this.buildBiome(this.biomeId);
    this.applyDepthOptics(this.depthM);
    this.bindEvents();

    if (!this.bundle.isSoftwareGl) {
      this.bundle.renderer.compile(this.scene, this.camera);
    }
    this.startLoop();
  }

  private setupLights(): void {
    this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x091526, 1.0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    this.sunLight.position.set(12, 34, 10);
    if (!this.bundle.isSoftwareGl && QUALITY_PRESETS[this.qualityTier].enableShadows) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      const d = 24;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.sunLight);

    // Subtle submersible/ROV floodlight for deep-sea exploration
    this.camHeadlamp = new THREE.SpotLight(0xe0f2fe, 0, 38, Math.PI / 4.5, 0.55, 1.4);
    this.scene.add(this.camHeadlamp);
    this.scene.add(this.camHeadlamp.target);
  }

  public setBiome(biomeId: BiomeId, defaultDepthM: number): void {
    this.biomeId = biomeId;
    this.depthM = defaultDepthM;
    this.clearBiome();
    this.buildBiome(biomeId);
    this.applyDepthOptics(defaultDepthM);
    this.resetCamera();
  }

  public setDepth(depthM: number): void {
    this.depthM = depthM;
    this.applyDepthOptics(depthM);
  }

  public setMoveInput(forward: number, strafe: number, vertical: number): void {
    this.touchMoveInput.forward = forward;
    this.touchMoveInput.strafe = strafe;
    this.touchMoveInput.vertical = vertical;
  }

  public resetCamera(): void {
    this.camera.position.set(0, -3.5, 16);
    this.controls.target.set(0, -5.5, 0);
    this.controls.update();
  }

  private applyDepthOptics(depthM: number): void {
    const optics = computeUnderwaterOptics(depthM, this.biomeId);
    this.scene.background = optics.waterColor;
    this.fog.color.copy(optics.waterColor);
    this.fog.density = optics.fogDensity;

    this.sunLight.intensity = optics.sunIntensity;
    this.sunLight.color.copy(optics.sunLightColor);
    this.hemiLight.color.copy(optics.skyAmbientColor);
    this.hemiLight.groundColor.copy(optics.groundBounceColor);
    this.hemiLight.intensity = this.biomeId === 'deep-sea' ? 0.22 : 0.85;

    // Activate ROV floodlight progressively in low-light twilight/midnight depths
    const headlampBoost =
      this.biomeId === 'deep-sea'
        ? 4.2
        : Math.max(0, Math.min(3.4, (depthM - 80) / 140));
    this.camHeadlamp.intensity = headlampBoost;

    this.shaderUniforms.forEach((u) => {
      if (u.causticStrength) {
        u.causticStrength.value =
          QUALITY_PRESETS[this.qualityTier].enableCaustics ? optics.causticsStrength : 0;
      }
    });

    this.lightRays.forEach((ray) => {
      const mat = ray.material as THREE.MeshBasicMaterial;
      mat.opacity =
        this.biomeId === 'deep-sea'
          ? 0
          : Math.max(0, 0.085 * (1 - Math.min(1, depthM / 140)));
    });

    this.callbacks.onOpticsChange?.(optics);
  }

  private clearBiome(): void {
    this.scene.remove(this.biomeGroup);
    disposeSceneGraph(this.biomeGroup);
    this.biomeGroup = new THREE.Group();
    this.shaderUniforms = [];
    this.lightRays = [];
    this.creatures = [];
    this.fishSchoolMesh = null;
    this.fishSchoolData = [];
    this.plumeParticles = null;
    this.clickableProxies = [];
    this.poiRings = [];
  }

  private buildBiome(biomeId: BiomeId): void {
    this.scene.add(this.biomeGroup);
    const preset = QUALITY_PRESETS[this.qualityTier];

    if (biomeId !== 'open-ocean') {
      this.buildSeafloor(biomeId);
    }

    if (preset.enableVolumetricRays && biomeId !== 'deep-sea') {
      this.buildVolumetricSunRays(biomeId);
    }

    this.buildMarineSnow(preset.particleCount, biomeId);

    switch (biomeId) {
      case 'coral-reef':
        this.buildCoralReefProps(preset.coralDensity);
        this.buildFishSchool(preset.fishCount, 0xf97316, 0x38bdf8);
        break;
      case 'kelp-forest':
        this.buildKelpForestProps(preset.coralDensity);
        this.buildFishSchool(preset.fishCount, 0xea580c, 0xfacc15);
        break;
      case 'open-ocean':
        this.buildOpenOceanCeiling();
        this.buildFishSchool(Math.floor(preset.fishCount * 0.8), 0x94a3b8, 0x38bdf8);
        break;
      case 'polar-ocean':
        this.buildPolarIceStructures();
        this.buildFishSchool(Math.floor(preset.fishCount * 0.45), 0x64748b, 0xe2e8f0);
        break;
      case 'deep-sea':
        this.buildDeepSeaVents();
        break;
    }

    this.populateBiomeCreatures(biomeId);
    this.buildScientificPois(biomeId);
  }

  private buildSeafloor(biomeId: BiomeId): void {
    const geo = new THREE.PlaneGeometry(110, 110, 72, 72);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, groundHeightAt(x, z, biomeId));
    }
    geo.computeVertexNormals();

    const maxAniso = this.bundle.renderer.capabilities.getMaxAnisotropy();
    const palette: Record<BiomeId, [string, string]> = {
      'coral-reef': ['#d6c7a9', '#b8a88a'],
      'kelp-forest': ['#3f4940', '#2b332c'],
      'open-ocean': ['#0b192c', '#061120'],
      'polar-ocean': ['#334155', '#1e293b'],
      'deep-sea': ['#1c1917', '#0f0e0e'],
    };
    const [baseHex, rippleHex] = palette[biomeId];
    const sandTex = createSandSeafloorTexture(maxAniso, baseHex, rippleHex);

    const mat = new THREE.MeshStandardMaterial({
      map: sandTex,
      roughness: biomeId === 'deep-sea' ? 0.92 : 0.84,
      metalness: 0.04,
    });

    // Inject animated dual-layer GLSL caustics onto seafloor PBR material
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.time = { value: 0 };
      shader.uniforms.causticStrength = { value: 0.8 };
      this.shaderUniforms.push(shader.uniforms as { time: { value: number }; causticStrength?: { value: number } });

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vSeafloorWorldPos;`,
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vSeafloorWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
         uniform float time;
         uniform float causticStrength;
         varying vec3 vSeafloorWorldPos;
         float causticPattern(vec2 p, float t) {
           float a = sin(p.x * 1.4 + t * 1.1) * cos(p.y * 1.3 - t * 0.9);
           float b = sin((p.x + p.y) * 1.1 - t * 0.8) * cos((p.x - p.y) * 1.5 + t * 1.2);
           return pow(clamp(0.5 + 0.5 * (a + b) * 0.5, 0.0, 1.0), 4.0);
         }`,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `float c = causticPattern(vSeafloorWorldPos.xz * 0.28, time);
         gl_FragColor.rgb += vec3(0.28, 0.72, 0.88) * c * causticStrength * 0.52;
         #include <dithering_fragment>`,
      );
    };

    const floor = new THREE.Mesh(geo, mat);
    floor.receiveShadow = true;
    this.biomeGroup.add(floor);
  }

  private buildVolumetricSunRays(biomeId: BiomeId): void {
    const rayGeo = new THREE.ConeGeometry(4.2, 28, 12, 1, true);
    const tint = biomeId === 'kelp-forest' ? 0x99f6e4 : biomeId === 'polar-ocean' ? 0xbae6fd : 0x7dd3fc;
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: tint,
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(rayGeo, mat);
      mesh.position.set((i - 2.5) * 7.5, 4, (i % 2 === 0 ? -1 : 1) * 6);
      mesh.rotation.z = -0.22;
      mesh.rotation.x = 0.1;
      this.biomeGroup.add(mesh);
      this.lightRays.push(mesh);
    }
  }

  private buildMarineSnow(count: number, biomeId: BiomeId): void {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = Math.random() * 24 - 13;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const tex = createParticleSpriteTexture();
    const mat = new THREE.PointsMaterial({
      size: biomeId === 'deep-sea' ? 0.24 : 0.18,
      map: tex,
      color: biomeId === 'deep-sea' ? 0x93c5fd : 0xe0f2fe,
      transparent: true,
      opacity: biomeId === 'deep-sea' ? 0.58 : 0.42,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.particles = new THREE.Points(geo, mat);
    this.biomeGroup.add(this.particles);
  }

  private buildCoralReefProps(density: number): void {
    const rockCount = Math.round(28 * density);
    const rockGeo = new THREE.DodecahedronGeometry(1.1, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    rocks.castShadow = true;
    rocks.receiveShadow = true;

    const palette = [
      new THREE.Color(0xf97316),
      new THREE.Color(0xfb7185),
      new THREE.Color(0xa855f7),
      new THREE.Color(0x14b8a6),
      new THREE.Color(0xfbbf24),
    ];

    for (let i = 0; i < rockCount; i++) {
      const angle = i * 2.39996; // Golden angle natural scatter
      const r = 3.5 + Math.sqrt(i + 1) * 4.2;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'coral-reef') - 0.15;
      const s = 0.7 + (i % 5) * 0.35;
      this._pos.set(x, y, z);
      this._quat.setFromEuler(new THREE.Euler(0, angle, 0));
      this._scale.set(s * 1.4, s * 0.75, s * 1.2);
      this._mat4.compose(this._pos, this._quat, this._scale);
      rocks.setMatrixAt(i, this._mat4);
    }
    rocks.computeBoundingSphere();
    this.biomeGroup.add(rocks);

    // Brain coral domes
    const brainCount = Math.round(32 * density);
    const brainGeo = new THREE.SphereGeometry(0.65, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65);
    const brainMat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
    const brains = new THREE.InstancedMesh(brainGeo, brainMat, brainCount);
    brains.castShadow = true;
    for (let i = 0; i < brainCount; i++) {
      const angle = i * 2.39996 + 0.7;
      const r = 2.8 + Math.sqrt(i + 1) * 3.8;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'coral-reef') - 0.05;
      const s = 0.6 + (i % 4) * 0.25;
      this._pos.set(x, y, z);
      this._quat.identity();
      this._scale.set(s, s * 0.85, s);
      this._mat4.compose(this._pos, this._quat, this._scale);
      brains.setMatrixAt(i, this._mat4);
      brains.setColorAt(i, palette[i % palette.length]);
    }
    brains.computeBoundingSphere();
    this.biomeGroup.add(brains);

    // Table coral plates
    const tableCount = Math.round(24 * density);
    const tableGeo = new THREE.CylinderGeometry(1.05, 0.22, 0.55, 12);
    tableGeo.translate(0, 0.28, 0);
    const tableMat = new THREE.MeshStandardMaterial({ roughness: 0.68 });
    const tables = new THREE.InstancedMesh(tableGeo, tableMat, tableCount);
    for (let i = 0; i < tableCount; i++) {
      const angle = i * 2.39996 + 1.4;
      const r = 4.2 + Math.sqrt(i + 1) * 4.4;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'coral-reef');
      const s = 0.75 + (i % 3) * 0.3;
      this._pos.set(x, y, z);
      this._quat.setFromEuler(new THREE.Euler(0, angle, 0));
      this._scale.set(s, s, s);
      this._mat4.compose(this._pos, this._quat, this._scale);
      tables.setMatrixAt(i, this._mat4);
      tables.setColorAt(i, palette[(i + 2) % palette.length]);
    }
    tables.computeBoundingSphere();
    this.biomeGroup.add(tables);

    // Staghorn branching pillars
    const branchCount = Math.round(40 * density);
    const branchGeo = new THREE.ConeGeometry(0.14, 1.45, 7);
    branchGeo.translate(0, 0.72, 0);
    const branchMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    const branches = new THREE.InstancedMesh(branchGeo, branchMat, branchCount);
    for (let i = 0; i < branchCount; i++) {
      const angle = i * 2.39996 + 2.1;
      const r = 2.5 + Math.sqrt(i + 1) * 3.5;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'coral-reef');
      const s = 0.7 + (i % 5) * 0.22;
      this._pos.set(x, y, z);
      this._quat.setFromEuler(new THREE.Euler((i % 3 - 1) * 0.22, angle, ((i + 1) % 3 - 1) * 0.18));
      this._scale.set(s, s * 1.25, s);
      this._mat4.compose(this._pos, this._quat, this._scale);
      branches.setMatrixAt(i, this._mat4);
      branches.setColorAt(i, palette[(i + 1) % palette.length]);
    }
    branches.computeBoundingSphere();
    this.biomeGroup.add(branches);
  }

  private buildKelpForestProps(density: number): void {
    // Granite boulders
    const rockCount = Math.round(24 * density);
    const rockGeo = new THREE.DodecahedronGeometry(1.3, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    for (let i = 0; i < rockCount; i++) {
      const angle = i * 2.39996;
      const r = 3.5 + Math.sqrt(i + 1) * 4.6;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'kelp-forest') - 0.2;
      this._pos.set(x, y, z);
      this._quat.setFromEuler(new THREE.Euler(0, angle, 0));
      this._scale.set(1.2, 0.85, 1.4);
      this._mat4.compose(this._pos, this._quat, this._scale);
      rocks.setMatrixAt(i, this._mat4);
    }
    rocks.computeBoundingSphere();
    this.biomeGroup.add(rocks);

    // Towering Macrocystis kelp stalks with vertex wave animation
    const stalkCount = Math.round(52 * density);
    const stalkGeo = new THREE.CylinderGeometry(0.055, 0.11, 14, 7, 14);
    stalkGeo.translate(0, 7, 0);
    const stalkMat = new THREE.MeshStandardMaterial({
      color: 0x65a30d,
      roughness: 0.65,
    });
    stalkMat.onBeforeCompile = (shader) => {
      shader.uniforms.time = { value: 0 };
      this.shaderUniforms.push(shader.uniforms as { time: { value: number } });
      shader.vertexShader = 'uniform float time;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float hFactor = clamp(position.y / 14.0, 0.0, 1.0);
         transformed.x += sin(time * 1.15 + position.y * 0.35) * 0.75 * hFactor;
         transformed.z += cos(time * 0.9 + position.y * 0.3) * 0.45 * hFactor;`,
      );
    };

    const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, stalkCount);
    const frondGeo = new THREE.PlaneGeometry(0.65, 1.45, 2, 4);
    const frondMat = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    frondMat.onBeforeCompile = stalkMat.onBeforeCompile;
    const fronds = new THREE.InstancedMesh(frondGeo, frondMat, stalkCount * 4);

    for (let i = 0; i < stalkCount; i++) {
      const angle = i * 2.39996;
      const r = 3.2 + Math.sqrt(i + 1) * 3.8;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = groundHeightAt(x, z, 'kelp-forest') - 0.1;
      const heightScale = 0.8 + (i % 4) * 0.18;
      this._pos.set(x, y, z);
      this._quat.setFromEuler(new THREE.Euler(0, angle, 0));
      this._scale.set(1, heightScale, 1);
      this._mat4.compose(this._pos, this._quat, this._scale);
      stalks.setMatrixAt(i, this._mat4);

      for (let f = 0; f < 4; f++) {
        const fy = y + 3.2 + f * 2.6 * heightScale;
        this._pos.set(x + Math.cos(angle + f) * 0.28, fy, z + Math.sin(angle + f) * 0.28);
        this._quat.setFromEuler(new THREE.Euler(0.35, angle + f * 1.5, 0.35));
        this._scale.set(1, 1, 1);
        this._mat4.compose(this._pos, this._quat, this._scale);
        fronds.setMatrixAt(i * 4 + f, this._mat4);
      }
    }
    stalks.computeBoundingSphere();
    fronds.computeBoundingSphere();
    this.biomeGroup.add(stalks, fronds);
  }

  private buildOpenOceanCeiling(): void {
    const surfaceGeo = new THREE.PlaneGeometry(140, 140, 24, 24);
    surfaceGeo.rotateX(Math.PI / 2);
    const surfaceMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const ceiling = new THREE.Mesh(surfaceGeo, surfaceMat);
    ceiling.position.y = 8.5;
    this.biomeGroup.add(ceiling);
  }

  private buildPolarIceStructures(): void {
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.25,
      metalness: 0.02,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.88,
    });

    // Hanging glacial sea-ice keels descending from surface
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 10 + (i % 3) * 8;
      const radius = 2.6 + (i % 4) * 1.1;
      const height = 6.5 + (i % 3) * 3.2;
      const keelGeo = new THREE.ConeGeometry(radius, height, 7);
      keelGeo.rotateX(Math.PI); // Pointing downward into water column
      const keel = new THREE.Mesh(keelGeo, iceMat);
      keel.position.set(Math.cos(angle) * dist, 5.5 - height * 0.2, Math.sin(angle) * dist);
      keel.rotation.y = angle;
      this.biomeGroup.add(keel);
    }

    // Surface sea-ice canopy slabs
    const canopyGeo = new THREE.PlaneGeometry(110, 110);
    canopyGeo.rotateX(Math.PI / 2);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.4,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.y = 6.8;
    this.biomeGroup.add(canopy);
  }

  private buildDeepSeaVents(): void {
    const ventMat = new THREE.MeshStandardMaterial({
      color: 0x292524,
      roughness: 0.94,
      metalness: 0.14,
    });

    const chimneyPositions = [
      [0, -2, 4.6],
      [-2.1, -3.2, 3.2],
      [2.2, -1.2, 3.8],
    ];

    chimneyPositions.forEach(([x, z, h]) => {
      const baseY = groundHeightAt(x, z, 'deep-sea') - 0.3;
      const geo = new THREE.CylinderGeometry(0.32, 1.05, h, 10, 4);
      geo.translate(0, h / 2, 0);
      const chimney = new THREE.Mesh(geo, ventMat);
      chimney.position.set(x, baseY, z);
      this.biomeGroup.add(chimney);

      // Subtle mineral vent heat glow
      const emberGeo = new THREE.SphereGeometry(0.28, 10, 10);
      const emberMat = new THREE.MeshBasicMaterial({ color: 0xea580c });
      const ember = new THREE.Mesh(emberGeo, emberMat);
      ember.position.set(x, baseY + h - 0.1, z);
      this.biomeGroup.add(ember);
    });

    const ventLight = new THREE.PointLight(0xf97316, 4.5, 16, 2);
    ventLight.position.set(0, groundHeightAt(0, -2, 'deep-sea') + 4.8, -2);
    this.biomeGroup.add(ventLight);

    // Rising black-smoker hydrothermal plume particles
    const plumeCount = 160;
    const plumePos = new Float32Array(plumeCount * 3);
    const ventBaseY = groundHeightAt(0, -2, 'deep-sea') + 4.4;
    for (let i = 0; i < plumeCount; i++) {
      plumePos[i * 3] = (Math.random() - 0.5) * 1.4;
      plumePos[i * 3 + 1] = ventBaseY + Math.random() * 9.5;
      plumePos[i * 3 + 2] = -2 + (Math.random() - 0.5) * 1.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(plumePos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.45,
      map: createParticleSpriteTexture(),
      color: 0x64748b,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.plumeParticles = new THREE.Points(pGeo, pMat);
    this.biomeGroup.add(this.plumeParticles);
  }

  private buildFishSchool(count: number, primaryHex: number, accentHex: number): void {
    const fishGeo = new THREE.ConeGeometry(0.11, 0.46, 6);
    fishGeo.rotateX(Math.PI / 2);
    fishGeo.scale(0.55, 1, 1);
    const fishMat = new THREE.MeshStandardMaterial({
      color: primaryHex,
      roughness: 0.35,
      metalness: 0.25,
    });
    const inst = new THREE.InstancedMesh(fishGeo, fishMat, count);
    inst.frustumCulled = false;

    const c1 = new THREE.Color(primaryHex);
    const c2 = new THREE.Color(accentHex);

    for (let i = 0; i < count; i++) {
      this.fishSchoolData.push({
        angle: (i / count) * Math.PI * 2 + Math.random() * 0.4,
        radius: 6 + (i % 7) * 2.2,
        y: -7 + (i % 9) * 1.15,
        speed: 0.28 + (i % 5) * 0.05,
        phase: i * 0.7,
      });
      inst.setColorAt(i, i % 3 === 0 ? c2 : c1);
    }
    this.fishSchoolMesh = inst;
    this.biomeGroup.add(inst);
  }

  private populateBiomeCreatures(biomeId: BiomeId): void {
    const specs: Array<{
      speciesId: string;
      center: [number, number, number];
      rx: number;
      rz: number;
      speed: number;
      scale: number;
    }> =
      biomeId === 'coral-reef'
        ? [
            { speciesId: 'green-sea-turtle', center: [0, -5.5, 0], rx: 8.5, rz: 6.5, speed: 0.22, scale: 1.05 },
            { speciesId: 'reef-manta-ray', center: [-2, -2.5, -2], rx: 12.5, rz: 10, speed: 0.19, scale: 1.35 },
            { speciesId: 'blacktip-reef-shark', center: [3, -6.5, 2], rx: 14, rz: 11, speed: 0.32, scale: 1.0 },
          ]
        : biomeId === 'kelp-forest'
          ? [
              { speciesId: 'leopard-shark', center: [0, -8.5, 0], rx: 10, rz: 9, speed: 0.24, scale: 1.1 },
              { speciesId: 'california-bat-ray', center: [-2, -4.5, 2], rx: 11, rz: 8, speed: 0.2, scale: 1.1 },
              { speciesId: 'garibaldi-damselfish', center: [4, -7.2, -3], rx: 3.5, rz: 3.2, speed: 0.42, scale: 1.15 },
            ]
          : biomeId === 'open-ocean'
            ? [
                { speciesId: 'humpback-whale', center: [0, -4.0, -8], rx: 18, rz: 14, speed: 0.11, scale: 2.3 },
                { speciesId: 'great-white-shark', center: [3, -6.5, 4], rx: 14, rz: 12, speed: 0.28, scale: 1.5 },
                { speciesId: 'moon-jellyfish', center: [-5, -2.5, 5], rx: 2.2, rz: 2.2, speed: 0.1, scale: 1.25 },
              ]
            : biomeId === 'polar-ocean'
              ? [
                  { speciesId: 'beluga-whale', center: [0, -3.5, 0], rx: 13, rz: 11, speed: 0.18, scale: 1.45 },
                  { speciesId: 'arctic-lions-mane-jelly', center: [-4, -2.5, 4], rx: 2.8, rz: 2.5, speed: 0.08, scale: 1.35 },
                  { speciesId: 'antarctic-toothfish', center: [5, -7.0, -3], rx: 8, rz: 7, speed: 0.22, scale: 1.3 },
                ]
              : [
                  { speciesId: 'humpback-anglerfish', center: [-2.5, -5.5, 3], rx: 3.6, rz: 3.2, speed: 0.14, scale: 1.35 },
                  { speciesId: 'humpback-anglerfish', center: [5.5, -6.5, -4], rx: 4.5, rz: 3.8, speed: 0.12, scale: 1.15 },
                ];

    specs.forEach((cfg, idx) => {
      const species = SPECIES_DATA.find((s) => s.id === cfg.speciesId);
      if (!species) return;
      const rig = createAnimalRig(
        species.model3D.type,
        species.model3D.primaryColor,
        species.model3D.accentColor,
        { withPointLight: biomeId === 'deep-sea' && idx === 0 },
      );
      rig.group.scale.setScalar(cfg.scale);

      // Invisible hit proxy for smooth creature clicking
      const hitGeo = new THREE.SphereGeometry(1.15, 8, 8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.userData = {
        inspectEvent: {
          kind: 'species',
          id: species.id,
          title: species.commonName,
          subtitle: `${species.scientificName} · ${species.conservationStatus}`,
          summary: species.description,
        } satisfies UnderwaterInspectEvent,
      };
      rig.group.add(hitProxy);
      this.clickableProxies.push(hitProxy);

      this.biomeGroup.add(rig.group);
      this.creatures.push({
        speciesId: species.id,
        rig,
        center: new THREE.Vector3(...cfg.center),
        radiusX: cfg.rx,
        radiusZ: cfg.rz,
        baseY: cfg.center[1],
        bobAmp: species.model3D.type === 'jellyfish' ? 1.1 : 0.45,
        speed: cfg.speed,
        phase: idx * 2.1,
        hitProxy,
      });
    });
  }

  private buildScientificPois(biomeId: BiomeId): void {
    const items = BIOME_POIS[biomeId] ?? [];
    const sphereGeo = new THREE.OctahedronGeometry(0.32, 0);
    const ringGeo = new THREE.RingGeometry(0.48, 0.58, 24);
    const hitGeo = new THREE.SphereGeometry(0.85, 8, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const item of items) {
      const groundY = groundHeightAt(item.x, item.z, biomeId);
      const y = biomeId === 'open-ocean' ? -4 + item.yOffset : groundY + item.yOffset;

      const poiGroup = new THREE.Group();
      poiGroup.position.set(item.x, y, item.z);

      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      });
      const core = new THREE.Mesh(sphereGeo, coreMat);
      poiGroup.add(core);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      poiGroup.add(ring);
      this.poiRings.push(ring);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData = {
        inspectEvent: {
          kind: 'poi',
          id: item.id,
          title: item.title,
          subtitle: `${item.category} · ${item.depthNote}`,
          summary: item.summary,
        } satisfies UnderwaterInspectEvent,
      };
      poiGroup.add(hit);
      this.clickableProxies.push(hit);

      this.biomeGroup.add(poiGroup);
    }
  }

  private updateCameraNavigation(delta: number): void {
    const moveSpeed = 11.5 * delta;
    let fwd = this.touchMoveInput.forward;
    let str = this.touchMoveInput.strafe;
    let vert = this.touchMoveInput.vertical;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) str += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) str -= 1;
    if (this.keys.has('Space') || this.keys.has('KeyE')) vert += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('KeyQ')) vert -= 1;

    if (fwd !== 0 || str !== 0 || vert !== 0) {
      this.camera.getWorldDirection(this._forward);
      this._forward.y = 0;
      if (this._forward.lengthSq() > 0.0001) this._forward.normalize();
      this._right.crossVectors(this._forward, this._up).normalize();

      this._moveDelta
        .set(0, 0, 0)
        .addScaledVector(this._forward, fwd * moveSpeed)
        .addScaledVector(this._right, str * moveSpeed);
      this._moveDelta.y = vert * moveSpeed * 0.75;

      this.camera.position.add(this._moveDelta);
      this.controls.target.add(this._moveDelta);
    }

    // Clamp inside safe underwater exploration volume
    const horizontalDist = Math.hypot(this.camera.position.x, this.camera.position.z);
    if (horizontalDist > 42) {
      const scale = 42 / horizontalDist;
      this.camera.position.x *= scale;
      this.camera.position.z *= scale;
    }

    const minFloorY = groundHeightAt(this.camera.position.x, this.camera.position.z, this.biomeId) + 1.4;
    const maxSurfaceY = 4.2;
    this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, minFloorY, maxSurfaceY);
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, minFloorY - 2, maxSurfaceY);

    // Aim camera headlamp straight ahead
    this.camera.getWorldDirection(this._forward);
    this.camHeadlamp.position.copy(this.camera.position);
    this.camHeadlamp.target.position.copy(this.camera.position).addScaledVector(this._forward, 10);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement
    ) {
      return;
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onPointerMove = (e: PointerEvent): void => {
    const rect = this.bundle.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableProxies, false);
    this.bundle.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private onClick = (e: MouseEvent): void => {
    const rect = this.bundle.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableProxies, false);
    if (hits.length > 0) {
      const event = hits[0].object.userData.inspectEvent as UnderwaterInspectEvent | undefined;
      if (event) {
        this.callbacks.onInspect?.(event);
      }
    }
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 900;
    const h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.bundle.renderer.setSize(w, h);
  };

  private bindEvents(): void {
    const dom = this.bundle.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('click', this.onClick);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const delta = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.getElapsedTime();

      this.updateCameraNavigation(delta);
      this.controls.update();

      // Update GLSL shader time uniforms
      this.shaderUniforms.forEach((u) => {
        u.time.value = elapsed;
      });

      // Gentle marine snow drift
      if (this.particles) {
        const pos = this.particles.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - delta * 0.22;
          if (y < -13) y = 11;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      // Hydrothermal plume rise
      if (this.plumeParticles) {
        const ventBaseY = groundHeightAt(0, -2, 'deep-sea') + 4.4;
        const pos = this.plumeParticles.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) + delta * 1.45;
          if (y > ventBaseY + 10) {
            y = ventBaseY;
            pos.setX(i, (Math.random() - 0.5) * 0.7);
            pos.setZ(i, -2 + (Math.random() - 0.5) * 0.7);
          }
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      // Update hero swimming creatures with path tangent heading
      for (const c of this.creatures) {
        const theta = elapsed * c.speed + c.phase;
        const x = c.center.x + Math.cos(theta) * c.radiusX;
        const z = c.center.z + Math.sin(theta) * c.radiusZ;
        const y = c.baseY + Math.sin(theta * 2.0) * c.bobAmp;

        const dx = -Math.sin(theta) * c.radiusX * c.speed;
        const dz = Math.cos(theta) * c.radiusZ * c.speed;
        c.rig.group.position.set(x, y, z);
        if (c.rig.modelType !== 'jellyfish') {
          c.rig.group.rotation.y = Math.atan2(dx, dz);
        }
        c.rig.update(elapsed + c.phase, delta, 1.0);
      }

      // Update schooling fish InstancedMesh
      if (this.fishSchoolMesh) {
        for (let i = 0; i < this.fishSchoolData.length; i++) {
          const f = this.fishSchoolData[i];
          const a = f.angle + elapsed * f.speed;
          const x = Math.cos(a) * f.radius;
          const z = Math.sin(a) * f.radius;
          const y = f.y + Math.sin(elapsed * 1.5 + f.phase) * 0.35;
          this._pos.set(x, y, z);
          const heading = Math.atan2(-Math.sin(a), Math.cos(a)) + Math.sin(elapsed * 8 + f.phase) * 0.1;
          this._quat.setFromEuler(new THREE.Euler(0, heading, 0));
          this._scale.set(1, 1, 1);
          this._mat4.compose(this._pos, this._quat, this._scale);
          this.fishSchoolMesh.setMatrixAt(i, this._mat4);
        }
        this.fishSchoolMesh.instanceMatrix.needsUpdate = true;
      }

      // Animate POI marker rings
      this.poiRings.forEach((ring, idx) => {
        const s = 1 + Math.sin(elapsed * 2.5 + idx) * 0.18;
        ring.scale.setScalar(s);
      });

      this.bundle.renderer.render(this.scene, this.camera);

      if (this.bundle.isSoftwareGl) {
        scheduleSoftwareGlAfterDraw(this.bundle.renderer, tick, (id) => {
          this.timerId = id;
        });
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.bundle.isSoftwareGl) {
      this.timerId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.timerId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    const dom = this.bundle.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('click', this.onClick);
    this.controls.dispose();
    disposeSceneGraph(this.scene);
    this.bundle.dispose();
  }
}
