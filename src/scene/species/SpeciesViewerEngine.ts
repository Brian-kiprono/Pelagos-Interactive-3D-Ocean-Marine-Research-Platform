import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { QualityTier } from '@/src/app/config/brand.config';
import type { AnimalModelType } from '@/src/types/ocean';
import {
  createStudioRenderer,
  disposeSceneGraph,
  scheduleSoftwareGlAfterDraw,
  type StudioRendererBundle,
} from '@/src/scene/core/rendererFactory';
import { createAnimalRig, type AnimatedAnimalRig } from '@/src/scene/animals/animalFactory';

export class SpeciesViewerEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private bundle: StudioRendererBundle;
  private controls: OrbitControls;
  private rig: AnimatedAnimalRig | null = null;
  private speedMultiplier = 1.0;
  private wireframe = false;
  private disposed = false;
  private frameId = 0;
  private timerId = 0;
  private clock = new THREE.Clock();

  constructor(
    container: HTMLElement,
    modelType: AnimalModelType,
    primaryColor: string,
    accentColor: string,
    qualityTier: QualityTier,
  ) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x081526);
    this.scene.fog = new THREE.FogExp2(0x081526, 0.045);

    const w = container.clientWidth || 520;
    const h = container.clientHeight || 360;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 60);
    this.camera.position.set(3.2, 1.4, 3.6);

    this.bundle = createStudioRenderer(container, qualityTier, this.scene);
    this.controls = new OrbitControls(this.camera, this.bundle.renderer.domElement);
    this.controls.enableDamping = !this.bundle.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 8.5;

    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.0);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff7ed, 1.85);
    key.position.set(5, 8, 5);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x2dd4bf, 0.9);
    rim.position.set(-5, 2, -5);
    this.scene.add(rim);

    // Subtle calibration floor grid
    const grid = new THREE.GridHelper(6, 12, 0x1e3a5f, 0x0f253d);
    grid.position.y = -1.25;
    this.scene.add(grid);

    this.setSpecimen(modelType, primaryColor, accentColor);
    window.addEventListener('resize', this.onResize);
    this.startLoop();
  }

  public setSpecimen(
    modelType: AnimalModelType,
    primaryColor: string,
    accentColor: string,
  ): void {
    if (this.rig) {
      this.scene.remove(this.rig.group);
      disposeSceneGraph(this.rig.group);
    }
    this.rig = createAnimalRig(modelType, primaryColor, accentColor, {
      withPointLight: modelType === 'anglerfish',
    });
    this.scene.add(this.rig.group);
    this.applyWireframe();
  }

  public setAnimationSpeed(speed: number): void {
    this.speedMultiplier = speed;
  }

  public setWireframe(enabled: boolean): void {
    this.wireframe = enabled;
    this.applyWireframe();
  }

  private applyWireframe(): void {
    if (!this.rig) return;
    this.rig.group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.wireframe = this.wireframe;
      }
    });
  }

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 520;
    const h = this.container.clientHeight || 360;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.bundle.renderer.setSize(w, h);
  };

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const delta = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.getElapsedTime();
      if (this.rig) {
        this.rig.update(elapsed, delta, this.speedMultiplier);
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
    window.removeEventListener('resize', this.onResize);
    this.controls.dispose();
    disposeSceneGraph(this.scene);
    this.bundle.dispose();
  }
}
