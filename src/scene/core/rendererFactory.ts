import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { QUALITY_PRESETS, type QualityTier } from '@/src/app/config/brand.config';

export function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function detectRecommendedQualityTier(): QualityTier {
  const { isSoftwareGl } = detectWebGLSupport();
  if (isSoftwareGl) return 'LOW';
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const isSmallViewport = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  if (isSmallViewport || cores <= 4) return 'BALANCED';
  return 'HIGH';
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  pmremTexture: THREE.Texture;
  isSoftwareGl: boolean;
  dispose: () => void;
}

export function createStudioRenderer(
  container: HTMLElement,
  qualityTier: QualityTier,
  scene: THREE.Scene,
): StudioRendererBundle {
  const { isSoftwareGl } = detectWebGLSupport();
  const preset = QUALITY_PRESETS[qualityTier];

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl && qualityTier !== 'LOW',
    powerPreference: 'high-performance',
    alpha: false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, preset.pixelRatioMax),
  );
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);

  renderer.shadowMap.enabled = !isSoftwareGl && preset.enableShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.replaceChildren();
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const pmremTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = pmremTarget.texture;
  pmremGenerator.dispose();

  return {
    renderer,
    pmremTexture: pmremTarget.texture,
    isSoftwareGl,
    dispose: () => {
      pmremTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

export function scheduleSoftwareGlAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (gl && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        registerTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        registerTimer(window.setTimeout(cb, 80));
      }
    };
    registerTimer(window.setTimeout(poll, 5));
  } else {
    registerTimer(window.setTimeout(cb, 80));
  }
}

export function disposeSceneGraph(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}
