import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { QualityTier } from '@/src/app/config/brand.config';
import type { OceanLocation, OceanBasinId } from '@/src/types/ocean';
import { OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import {
  createStudioRenderer,
  disposeSceneGraph,
  scheduleSoftwareGlAfterDraw,
  type StudioRendererBundle,
} from '@/src/scene/core/rendererFactory';
import { buildEarthTextures } from '@/src/scene/core/proceduralTextures';

const GLOBE_RADIUS = 2.0;

export function latLngToVector3(
  lat: number,
  lng: number,
  radius = GLOBE_RADIUS,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const phi = ((lng + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  target.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return target;
}

const OCEAN_CURRENT_ARCS: Array<{
  name: string;
  color: number;
  points: Array<[number, number]>;
}> = [
  {
    name: 'Gulf Stream',
    color: 0x38bdf8,
    points: [
      [25, -80],
      [34, -74],
      [41, -55],
      [50, -30],
      [58, -10],
    ],
  },
  {
    name: 'Kuroshio Current',
    color: 0x2dd4bf,
    points: [
      [18, 124],
      [26, 128],
      [34, 139],
      [40, 155],
      [42, 175],
    ],
  },
  {
    name: 'Humboldt Current',
    color: 0x7dd3fc,
    points: [
      [-45, -76],
      [-32, -73],
      [-18, -73],
      [-6, -82],
      [0, -90],
    ],
  },
  {
    name: 'Antarctic Circumpolar',
    color: 0x60a5fa,
    points: [
      [-58, -70],
      [-56, -20],
      [-55, 40],
      [-56, 110],
      [-58, 170],
    ],
  },
];

export interface GlobeEngineCallbacks {
  onSelectLocation: (location: OceanLocation) => void;
  onHoverLocation: (location: OceanLocation | null, screenPos?: { x: number; y: number }) => void;
}

export class GlobeEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private bundle: StudioRendererBundle;
  private controls: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private clickableTargets: THREE.Mesh[] = [];
  private markerRings = new Map<string, THREE.Mesh>();
  private currentsGroup = new THREE.Group();
  private markersGroup = new THREE.Group();
  private starsPoints: THREE.Points;
  private callbacks: GlobeEngineCallbacks;

  private flyTargetDir: THREE.Vector3 | null = null;
  private flyTargetDistance = 3.45;
  private selectedId: string | null = null;
  private autoRotate = true;
  private showCurrents = true;
  private disposed = false;
  private frameId = 0;
  private timerId = 0;
  private lastRaycastMs = 0;
  private clock = new THREE.Clock();

  private readonly _v1 = new THREE.Vector3();
  private readonly _v2 = new THREE.Vector3();

  constructor(
    container: HTMLElement,
    qualityTier: QualityTier,
    callbacks: GlobeEngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050b14);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 560;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    // Start facing Atlantic / Americas / Pacific corridor
    latLngToVector3(14, -55, 4.35, this.camera.position);

    this.bundle = createStudioRenderer(container, qualityTier, this.scene);

    this.controls = new OrbitControls(this.camera, this.bundle.renderer.domElement);
    this.controls.enablePan = false;
    this.controls.enableDamping = !this.bundle.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.45;
    this.controls.maxDistance = 6.2;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;

    this.controls.addEventListener('start', () => {
      this.flyTargetDir = null;
      this.autoRotate = false;
    });

    this.setupLighting();
    this.starsPoints = this.createStarfield();
    this.createGlobeMesh();
    this.createAtmosphereShell();
    this.createOceanCurrents();
    this.createLocationMarkers(OCEAN_LOCATIONS);

    this.bindEvents();
    if (!this.bundle.isSoftwareGl) {
      this.bundle.renderer.compile(this.scene, this.camera);
    }
    this.startLoop();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.75);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7ed, 1.9);
    sun.position.set(8, 5, 7);
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rim.position.set(-7, -3, -6);
    this.scene.add(rim);
  }

  private createStarfield(): THREE.Points {
    const count = 700;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.06,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    return pts;
  }

  private createGlobeMesh(): void {
    const maxAniso = this.bundle.renderer.capabilities.getMaxAnisotropy();
    const { colorMap, roughnessMap } = buildEarthTextures(maxAniso);

    const geo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 54);
    const mat = new THREE.MeshStandardMaterial({
      map: colorMap,
      roughnessMap,
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.55,
    });
    const globe = new THREE.Mesh(geo, mat);
    this.scene.add(globe);
  }

  private createAtmosphereShell(): void {
    const geo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.075, 48, 36);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(0.68 - dot(vNormal, -viewDir), 3.2);
          vec3 glow = mix(vec3(0.08, 0.45, 0.78), vec3(0.18, 0.83, 0.75), clamp(fresnel, 0.0, 1.0));
          gl_FragColor = vec4(glow, clamp(fresnel * 0.65, 0.0, 0.65));
        }
      `,
    });
    const shell = new THREE.Mesh(geo, mat);
    this.scene.add(shell);
  }

  private createOceanCurrents(): void {
    this.currentsGroup.name = 'ocean-currents';
    for (const current of OCEAN_CURRENT_ARCS) {
      const vecs = current.points.map(([lat, lng]) =>
        latLngToVector3(lat, lng, GLOBE_RADIUS + 0.018),
      );
      const curve = new THREE.CatmullRomCurve3(vecs);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.0085, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: current.color,
        transparent: true,
        opacity: 0.55,
      });
      const mesh = new THREE.Mesh(tubeGeo, tubeMat);
      this.currentsGroup.add(mesh);
    }
    this.scene.add(this.currentsGroup);
  }

  private createLocationMarkers(locations: OceanLocation[]): void {
    const coreGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const ringGeo = new THREE.RingGeometry(0.052, 0.072, 24);
    const hitGeo = new THREE.SphereGeometry(0.095, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const loc of locations) {
      const pos = latLngToVector3(loc.coordinates.lat, loc.coordinates.lng, GLOBE_RADIUS + 0.025);
      const normal = pos.clone().normalize();

      const colorHex =
        loc.biomeId === 'deep-sea'
          ? 0x38bdf8
          : loc.biomeId === 'coral-reef'
            ? 0xf97316
            : loc.biomeId === 'polar-ocean'
              ? 0xe0f2fe
              : 0x2dd4bf;

      const coreMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.85,
        roughness: 0.3,
      });

      const markerGroup = new THREE.Group();
      markerGroup.position.copy(pos);
      markerGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);

      const core = new THREE.Mesh(coreGeo, coreMat);
      markerGroup.add(core);

      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.z = 0.004;
      markerGroup.add(ring);
      this.markerRings.set(loc.id, ring);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData = { location: loc };
      markerGroup.add(hit);
      this.clickableTargets.push(hit);

      this.markersGroup.add(markerGroup);
    }

    this.scene.add(this.markersGroup);
  }

  public setFilteredLocations(visibleIds: Set<string>): void {
    this.clickableTargets.forEach((hit) => {
      const loc = hit.userData.location as OceanLocation | undefined;
      if (!loc || !hit.parent) return;
      hit.parent.visible = visibleIds.has(loc.id);
    });
  }

  public setSelectedLocation(locationId: string | null): void {
    this.selectedId = locationId;
    this.markerRings.forEach((ring, id) => {
      const isSelected = id === locationId;
      ring.scale.setScalar(isSelected ? 1.55 : 1.0);
    });
  }

  public flyToCoordinates(lat: number, lng: number, distance = 3.25): void {
    this.flyTargetDir = latLngToVector3(lat, lng, 1).normalize();
    this.flyTargetDistance = distance;
    this.autoRotate = false;
  }

  public flyToOcean(oceanId: OceanBasinId): void {
    const centers: Record<OceanBasinId, [number, number, number]> = {
      pacific: [5, -155, 4.35],
      atlantic: [20, -40, 4.15],
      indian: [-14, 75, 4.1],
      southern: [-64, 0, 4.2],
      arctic: [80, 10, 4.0],
    };
    const [lat, lng, dist] = centers[oceanId];
    this.flyToCoordinates(lat, lng, dist);
  }

  public setCurrentsVisible(visible: boolean): void {
    this.showCurrents = visible;
    this.currentsGroup.visible = this.showCurrents;
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public resetView(): void {
    this.flyToCoordinates(14, -55, 4.35);
    this.autoRotate = true;
  }

  private updatePointer(event: PointerEvent): void {
    const rect = this.bundle.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerMove = (event: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastRaycastMs < 40) return;
    this.lastRaycastMs = now;

    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableTargets, false);
    const visibleHit = hits.find((h) => h.object.parent?.visible);

    if (visibleHit) {
      const loc = visibleHit.object.userData.location as OceanLocation;
      this.bundle.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onHoverLocation(loc, { x: event.clientX, y: event.clientY });
    } else {
      this.bundle.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverLocation(null);
    }
  };

  private onClick = (event: MouseEvent): void => {
    const rect = this.bundle.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableTargets, false);
    const visibleHit = hits.find((h) => h.object.parent?.visible);

    if (visibleHit) {
      const loc = visibleHit.object.userData.location as OceanLocation;
      this.setSelectedLocation(loc.id);
      this.flyToCoordinates(loc.coordinates.lat, loc.coordinates.lng, 3.15);
      this.callbacks.onSelectLocation(loc);
    }
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 560;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.bundle.renderer.setSize(w, h);
  };

  private bindEvents(): void {
    const dom = this.bundle.renderer.domElement;
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('click', this.onClick);
    window.addEventListener('resize', this.onResize);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const delta = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.getElapsedTime();

      if (this.flyTargetDir) {
        const currentDist = this.camera.position.length();
        const nextDist = THREE.MathUtils.damp(currentDist, this.flyTargetDistance, 4.5, delta);
        this._v1.copy(this.camera.position).normalize();
        const lerpAlpha = 1 - Math.exp(-4.8 * delta);
        this._v2.copy(this._v1).lerp(this.flyTargetDir, lerpAlpha).normalize();
        this.camera.position.copy(this._v2.multiplyScalar(nextDist));

        if (
          this._v1.distanceTo(this.flyTargetDir) < 0.008 &&
          Math.abs(currentDist - this.flyTargetDistance) < 0.02
        ) {
          this.flyTargetDir = null;
        }
      } else if (this.autoRotate) {
        const angle = delta * 0.045;
        const x = this.camera.position.x;
        const z = this.camera.position.z;
        this.camera.position.x = x * Math.cos(angle) - z * Math.sin(angle);
        this.camera.position.z = x * Math.sin(angle) + z * Math.cos(angle);
      }

      // Subtle marker breathing on selected pin
      if (this.selectedId) {
        const ring = this.markerRings.get(this.selectedId);
        if (ring) {
          const s = 1.45 + Math.sin(elapsed * 3.2) * 0.16;
          ring.scale.setScalar(s);
        }
      }

      this.controls.update();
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
    const dom = this.bundle.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('click', this.onClick);
    window.removeEventListener('resize', this.onResize);
    this.controls.dispose();
    disposeSceneGraph(this.scene);
    this.bundle.dispose();
  }
}
