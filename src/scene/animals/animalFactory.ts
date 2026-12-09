import * as THREE from 'three';
import type { AnimalModelType } from '@/src/types/ocean';

export interface AnimatedAnimalRig {
  group: THREE.Group;
  modelType: AnimalModelType;
  update: (elapsed: number, delta: number, speedMultiplier?: number) => void;
}

function makeMaterial(
  colorHex: string,
  roughness: number,
  metalness = 0.05,
  extras?: Partial<THREE.MeshPhysicalMaterialParameters>,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness,
    metalness,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    ...extras,
  });
}

export function createSharkRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const bodyMat = makeMaterial(primaryHex, 0.38, 0.08);
  const bellyMat = makeMaterial(accentHex, 0.58, 0.04);
  const finMat = makeMaterial(primaryHex, 0.48, 0.05);
  const eyeMat = makeMaterial('#090d16', 0.12, 0.2);

  // 1. Primary fusiform body via LatheGeometry (aligned along Z axis)
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    // Nose at t=0, tail peduncle at t=1
    const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.36 * (1 - 0.55 * Math.pow(t, 2));
    profile.push(new THREE.Vector2(Math.max(0.015, r), (0.5 - t) * 2.5));
  }
  const bodyGeo = new THREE.LatheGeometry(profile, 18);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(0.86, 1.0, 1.0);
  group.add(body);

  // 2. Countershaded ventral underbelly
  const bellyGeo = new THREE.SphereGeometry(0.3, 14, 12);
  bellyGeo.scale(0.75, 0.55, 2.55);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, -0.1, 0.1);
  group.add(belly);

  // 3. Dorsal fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.18, 0.52, -0.25, 0.56);
  dorsalShape.quadraticCurveTo(-0.32, 0.22, -0.45, 0);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  dorsalGeo.rotateY(Math.PI / 2);
  const dorsal = new THREE.Mesh(dorsalGeo, finMat);
  dorsal.position.set(-0.025, 0.22, 0.12);
  group.add(dorsal);

  // 4 & 5. Swept Pectoral Fins
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0);
  pecShape.lineTo(0.65, -0.32);
  pecShape.quadraticCurveTo(0.32, -0.42, -0.15, -0.15);
  pecShape.closePath();
  const pecGeo = new THREE.ExtrudeGeometry(pecShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  pecGeo.rotateX(Math.PI / 2);

  const leftPec = new THREE.Mesh(pecGeo, finMat);
  leftPec.position.set(0.2, -0.14, 0.25);
  leftPec.rotation.z = -0.18;
  group.add(leftPec);

  const rightPec = new THREE.Mesh(pecGeo, finMat);
  rightPec.scale.x = -1;
  rightPec.position.set(-0.2, -0.14, 0.25);
  rightPec.rotation.z = 0.18;
  group.add(rightPec);

  // 6. Articulated Tail Peduncle + Crescent Caudal Fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -1.05);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0.08);
  tailShape.lineTo(-0.46, 0.56);
  tailShape.quadraticCurveTo(-0.22, 0.05, -0.2, 0);
  tailShape.quadraticCurveTo(-0.22, -0.05, -0.38, -0.42);
  tailShape.lineTo(0, -0.08);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  tailGeo.rotateY(Math.PI / 2);
  const tailFin = new THREE.Mesh(tailGeo, finMat);
  tailFin.position.set(-0.02, 0, 0);
  tailPivot.add(tailFin);
  group.add(tailPivot);

  // 7. Eyes
  const eyeGeo = new THREE.SphereGeometry(0.038, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.18, 0.06, 0.85);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(-0.18, 0.06, 0.85);
  group.add(eyeL, eyeR);

  return {
    group,
    modelType: 'shark',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const freq = 3.6 * speedMultiplier;
      tailPivot.rotation.y = Math.sin(elapsed * freq) * 0.34;
      group.rotation.y = Math.sin(elapsed * freq - 0.6) * 0.07;
      leftPec.rotation.z = -0.18 + Math.sin(elapsed * 1.4) * 0.04;
      rightPec.rotation.z = 0.18 - Math.sin(elapsed * 1.4) * 0.04;
    },
  };
}

export function createMantaRayRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const dorsalMat = makeMaterial(primaryHex, 0.42, 0.06);
  const ventralMat = makeMaterial(accentHex, 0.66, 0.02);

  // 1. Central body core
  const coreGeo = new THREE.SphereGeometry(0.45, 18, 14);
  coreGeo.scale(1.1, 0.32, 1.55);
  const core = new THREE.Mesh(coreGeo, dorsalMat);
  group.add(core);

  // 2. Ventral disc
  const bellyGeo = new THREE.SphereGeometry(0.42, 16, 12);
  bellyGeo.scale(1.05, 0.22, 1.45);
  const belly = new THREE.Mesh(bellyGeo, ventralMat);
  belly.position.y = -0.06;
  group.add(belly);

  // 3 & 4. Articulated Left & Right Triangular Wings (2 segments each for wave curl)
  const wingInnerShape = new THREE.Shape();
  wingInnerShape.moveTo(0, 0.45);
  wingInnerShape.lineTo(0.85, 0.05);
  wingInnerShape.lineTo(0.75, -0.38);
  wingInnerShape.lineTo(0, -0.45);
  wingInnerShape.closePath();
  const wingInnerGeo = new THREE.ExtrudeGeometry(wingInnerShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  wingInnerGeo.rotateX(Math.PI / 2);

  const wingTipShape = new THREE.Shape();
  wingTipShape.moveTo(0, 0.18);
  wingTipShape.quadraticCurveTo(0.5, 0.05, 0.85, -0.22);
  wingTipShape.quadraticCurveTo(0.4, -0.34, 0, -0.25);
  wingTipShape.closePath();
  const wingTipGeo = new THREE.ExtrudeGeometry(wingTipShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  wingTipGeo.rotateX(Math.PI / 2);

  const leftInnerPivot = new THREE.Group();
  leftInnerPivot.position.set(0.28, 0, 0);
  leftInnerPivot.add(new THREE.Mesh(wingInnerGeo, dorsalMat));
  const leftTipPivot = new THREE.Group();
  leftTipPivot.position.set(0.78, 0, -0.1);
  leftTipPivot.add(new THREE.Mesh(wingTipGeo, dorsalMat));
  leftInnerPivot.add(leftTipPivot);
  group.add(leftInnerPivot);

  const rightInnerPivot = new THREE.Group();
  rightInnerPivot.position.set(-0.28, 0, 0);
  const rInnerMesh = new THREE.Mesh(wingInnerGeo, dorsalMat);
  rInnerMesh.scale.x = -1;
  rightInnerPivot.add(rInnerMesh);
  const rightTipPivot = new THREE.Group();
  rightTipPivot.position.set(-0.78, 0, -0.1);
  const rTipMesh = new THREE.Mesh(wingTipGeo, dorsalMat);
  rTipMesh.scale.x = -1;
  rightTipPivot.add(rTipMesh);
  rightInnerPivot.add(rightTipPivot);
  group.add(rightInnerPivot);

  // 5 & 6. Cephalic lobes
  const lobeGeo = new THREE.CylinderGeometry(0.035, 0.055, 0.34, 8);
  lobeGeo.rotateX(Math.PI / 2);
  const lobeL = new THREE.Mesh(lobeGeo, dorsalMat);
  lobeL.position.set(0.2, -0.02, 0.72);
  const lobeR = new THREE.Mesh(lobeGeo, dorsalMat);
  lobeR.position.set(-0.2, -0.02, 0.72);
  group.add(lobeL, lobeR);

  // 7. Whip tail
  const tailGeo = new THREE.CylinderGeometry(0.03, 0.004, 1.3, 8);
  tailGeo.rotateX(Math.PI / 2);
  const tail = new THREE.Mesh(tailGeo, dorsalMat);
  tail.position.set(0, -0.02, -1.15);
  group.add(tail);

  return {
    group,
    modelType: 'manta-ray',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 2.0 * speedMultiplier;
      const innerAngle = Math.sin(elapsed * f) * 0.24;
      const tipAngle = Math.sin(elapsed * f - 0.85) * 0.35;
      leftInnerPivot.rotation.z = innerAngle;
      rightInnerPivot.rotation.z = -innerAngle;
      leftTipPivot.rotation.z = tipAngle;
      rightTipPivot.rotation.z = -tipAngle;
      group.position.y += Math.sin(elapsed * f) * 0.0012;
    },
  };
}

export function createJellyfishRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const bellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(primaryHex),
    roughness: 0.15,
    metalness: 0.0,
    transparent: true,
    opacity: 0.62,
    clearcoat: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.35,
    roughness: 0.4,
    transparent: true,
    opacity: 0.78,
  });

  // 1. Umbrella bell via LatheGeometry
  const bellPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI * 0.56) * 0.52;
    const y = Math.cos(t * Math.PI * 0.56) * 0.34;
    bellPts.push(new THREE.Vector2(x, y));
  }
  const bellGeo = new THREE.LatheGeometry(bellPts, 24);
  const bell = new THREE.Mesh(bellGeo, bellMat);
  group.add(bell);

  // 2-5. Four characteristic horseshoe gonads inside bell
  const gonadGeo = new THREE.TorusGeometry(0.075, 0.018, 8, 16, Math.PI * 1.35);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const g = new THREE.Mesh(gonadGeo, coreMat);
    g.rotation.x = Math.PI / 2;
    g.rotation.z = angle;
    g.position.set(Math.cos(angle) * 0.16, 0.18, Math.sin(angle) * 0.16);
    bell.add(g);
  }

  // 6-11. Trailing oral arms & tentacles
  const tentacles: THREE.Mesh[] = [];
  const tentacleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    transparent: true,
    opacity: 0.55,
    roughness: 0.5,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = i % 2 === 0 ? 0.14 : 0.34;
    const len = i % 2 === 0 ? 0.95 : 1.15;
    const tGeo = new THREE.CylinderGeometry(0.022, 0.006, len, 6);
    tGeo.translate(0, -len / 2, 0);
    const tMesh = new THREE.Mesh(tGeo, tentacleMat);
    tMesh.position.set(Math.cos(angle) * radius, 0.04, Math.sin(angle) * radius);
    group.add(tMesh);
    tentacles.push(tMesh);
  }

  return {
    group,
    modelType: 'jellyfish',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 1.8 * speedMultiplier;
      const pulse = Math.sin(elapsed * f);
      const radialScale = 1 + pulse * 0.14;
      const heightScale = 1 - pulse * 0.16;
      bell.scale.set(radialScale, heightScale, radialScale);
      tentacles.forEach((t, idx) => {
        t.rotation.x = Math.sin(elapsed * f - idx * 0.5) * 0.14;
        t.rotation.z = Math.cos(elapsed * f * 0.8 + idx) * 0.12;
      });
    },
  };
}

export function createSeaTurtleRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const shellMat = makeMaterial(primaryHex, 0.55, 0.08);
  const skinMat = makeMaterial(accentHex, 0.65, 0.03);
  const eyeMat = makeMaterial('#090d16', 0.15, 0.1);

  // 1. Carapace dome
  const shellGeo = new THREE.SphereGeometry(0.55, 18, 14);
  shellGeo.scale(0.95, 0.38, 1.25);
  const shell = new THREE.Mesh(shellGeo, shellMat);
  group.add(shell);

  // 2. Plastron underside
  const plastronGeo = new THREE.SphereGeometry(0.48, 14, 10);
  plastronGeo.scale(0.9, 0.2, 1.18);
  const plastron = new THREE.Mesh(plastronGeo, skinMat);
  plastron.position.y = -0.09;
  group.add(plastron);

  // 3. Head + eyes
  const headGeo = new THREE.SphereGeometry(0.16, 12, 10);
  headGeo.scale(0.85, 0.82, 1.25);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0, 0.02, 0.75);
  group.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.028, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.11, 0.04, 0.83);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(-0.11, 0.04, 0.83);
  group.add(eyeL, eyeR);

  // 4 & 5. Elongated Fore-Flippers
  const flipperShape = new THREE.Shape();
  flipperShape.moveTo(0, 0.08);
  flipperShape.quadraticCurveTo(0.45, 0.14, 0.72, -0.18);
  flipperShape.quadraticCurveTo(0.32, -0.24, 0, -0.08);
  flipperShape.closePath();
  const flipperGeo = new THREE.ExtrudeGeometry(flipperShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  flipperGeo.rotateX(Math.PI / 2);

  const leftFlipper = new THREE.Mesh(flipperGeo, skinMat);
  leftFlipper.position.set(0.4, -0.04, 0.35);
  group.add(leftFlipper);

  const rightFlipper = new THREE.Mesh(flipperGeo, skinMat);
  rightFlipper.scale.x = -1;
  rightFlipper.position.set(-0.4, -0.04, 0.35);
  group.add(rightFlipper);

  // 6 & 7. Rear steering flippers
  const rearGeo = new THREE.SphereGeometry(0.14, 10, 8);
  rearGeo.scale(0.65, 0.25, 1.45);
  const rearL = new THREE.Mesh(rearGeo, skinMat);
  rearL.position.set(0.26, -0.05, -0.66);
  rearL.rotation.y = 0.35;
  const rearR = new THREE.Mesh(rearGeo, skinMat);
  rearR.position.set(-0.26, -0.05, -0.66);
  rearR.rotation.y = -0.35;
  group.add(rearL, rearR);

  return {
    group,
    modelType: 'sea-turtle',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 1.65 * speedMultiplier;
      const strokeZ = Math.sin(elapsed * f) * 0.38;
      const featherX = Math.cos(elapsed * f) * 0.22;
      leftFlipper.rotation.z = strokeZ;
      leftFlipper.rotation.x = featherX;
      rightFlipper.rotation.z = -strokeZ;
      rightFlipper.rotation.x = featherX;
      head.rotation.x = Math.sin(elapsed * 0.8) * 0.05;
    },
  };
}

export function createWhaleRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const bodyMat = makeMaterial(primaryHex, 0.45, 0.06);
  const bellyMat = makeMaterial(accentHex, 0.62, 0.03);

  // 1. Streamlined Balaenopterid body
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const r = Math.sin(Math.pow(t, 0.58) * Math.PI) * 0.52 * (1 - 0.62 * Math.pow(t, 2.2));
    pts.push(new THREE.Vector2(Math.max(0.02, r), (0.5 - t) * 4.2));
  }
  const bodyGeo = new THREE.LatheGeometry(pts, 20);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(0.9, 0.92, 1.0);
  group.add(body);

  // 2. Grooved ventral pleats area
  const bellyGeo = new THREE.SphereGeometry(0.44, 16, 12);
  bellyGeo.scale(0.84, 0.55, 2.6);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, -0.14, 0.45);
  group.add(belly);

  // 3 & 4. Elongated Pectoral Flippers
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0.08);
  pecShape.quadraticCurveTo(0.8, 0.04, 1.38, -0.34);
  pecShape.quadraticCurveTo(0.65, -0.32, 0, -0.12);
  pecShape.closePath();
  const pecGeo = new THREE.ExtrudeGeometry(pecShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  pecGeo.rotateX(Math.PI / 2);

  const pecL = new THREE.Mesh(pecGeo, bellyMat);
  pecL.position.set(0.35, -0.14, 0.6);
  pecL.rotation.z = -0.22;
  const pecR = new THREE.Mesh(pecGeo, bellyMat);
  pecR.scale.x = -1;
  pecR.position.set(-0.35, -0.14, 0.6);
  pecR.rotation.z = 0.22;
  group.add(pecL, pecR);

  // 5. Dorsal hump
  const dorsalGeo = new THREE.ConeGeometry(0.11, 0.24, 6);
  dorsalGeo.scale(0.5, 1, 1.5);
  const dorsal = new THREE.Mesh(dorsalGeo, bodyMat);
  dorsal.position.set(0, 0.34, -0.45);
  dorsal.rotation.x = -0.35;
  group.add(dorsal);

  // 6. Horizontal Tail Fluke Pivot (dorso-ventral vertical strokes)
  const flukePivot = new THREE.Group();
  flukePivot.position.set(0, 0, -1.9);
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0.12);
  flukeShape.quadraticCurveTo(0.55, 0.04, 0.88, -0.28);
  flukeShape.quadraticCurveTo(0.32, -0.18, 0, -0.06);
  flukeShape.quadraticCurveTo(-0.32, -0.18, -0.88, -0.28);
  flukeShape.quadraticCurveTo(-0.55, 0.04, 0, 0.12);
  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  flukeGeo.rotateX(Math.PI / 2);
  const fluke = new THREE.Mesh(flukeGeo, bodyMat);
  flukePivot.add(fluke);
  group.add(flukePivot);

  return {
    group,
    modelType: 'whale',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 1.25 * speedMultiplier;
      flukePivot.rotation.x = Math.sin(elapsed * f) * 0.28;
      group.rotation.x = Math.sin(elapsed * f - 0.8) * 0.045;
      pecL.rotation.z = -0.22 + Math.sin(elapsed * f * 0.7) * 0.06;
      pecR.rotation.z = 0.22 - Math.sin(elapsed * f * 0.7) * 0.06;
    },
  };
}

export function createAnglerfishRig(
  primaryHex: string,
  escaHex: string,
  withPointLight = false,
): AnimatedAnimalRig {
  const group = new THREE.Group();
  const bodyMat = makeMaterial(primaryHex, 0.72, 0.05);
  const teethMat = makeMaterial('#e2e8f0', 0.22, 0.05, { transparent: true, opacity: 0.82 });
  const escaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(escaHex),
    emissive: new THREE.Color(escaHex),
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // 1. Globular deep-sea body
  const bodyGeo = new THREE.SphereGeometry(0.45, 18, 14);
  bodyGeo.scale(0.9, 0.95, 1.15);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  // 2. Cavernous lower jaw
  const jawGeo = new THREE.TorusGeometry(0.28, 0.07, 10, 18, Math.PI);
  const jaw = new THREE.Mesh(jawGeo, bodyMat);
  jaw.position.set(0, -0.14, 0.34);
  jaw.rotation.x = Math.PI * 0.78;
  group.add(jaw);

  // 3. Translucent recurved teeth
  for (let i = -3; i <= 3; i++) {
    const toothGeo = new THREE.ConeGeometry(0.018, 0.12, 5);
    const tooth = new THREE.Mesh(toothGeo, teethMat);
    const angle = i * 0.28;
    tooth.position.set(Math.sin(angle) * 0.25, -0.05, 0.42 + Math.cos(angle) * 0.16);
    tooth.rotation.x = -0.35;
    group.add(tooth);
  }

  // 4. Articulated Illicium stalk + glowing Bioluminescent Esca
  const stalkPivot = new THREE.Group();
  stalkPivot.position.set(0, 0.34, 0.22);
  const stalkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.26, 0.18),
    new THREE.Vector3(0, 0.24, 0.48),
    new THREE.Vector3(0, 0.08, 0.62),
  ]);
  const stalkGeo = new THREE.TubeGeometry(stalkCurve, 14, 0.014, 6, false);
  const stalk = new THREE.Mesh(stalkGeo, bodyMat);
  stalkPivot.add(stalk);

  const esca = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), escaMat);
  esca.position.set(0, 0.06, 0.63);
  stalkPivot.add(esca);

  if (withPointLight) {
    const lureLight = new THREE.PointLight(new THREE.Color(escaHex), 1.8, 6.5, 2);
    lureLight.position.copy(esca.position);
    stalkPivot.add(lureLight);
  }
  group.add(stalkPivot);

  // 5. Pectoral paddle fins + tail fin
  const finGeo = new THREE.CircleGeometry(0.16, 10);
  const finMat = makeMaterial(primaryHex, 0.65, 0.02, {
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78,
  });
  const finL = new THREE.Mesh(finGeo, finMat);
  finL.position.set(0.38, -0.04, -0.05);
  finL.rotation.y = Math.PI * 0.35;
  const finR = new THREE.Mesh(finGeo, finMat);
  finR.position.set(-0.38, -0.04, -0.05);
  finR.rotation.y = -Math.PI * 0.35;
  const tailFin = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), finMat);
  tailFin.position.set(0, 0, -0.62);
  tailFin.rotation.y = Math.PI / 2;
  group.add(finL, finR, tailFin);

  return {
    group,
    modelType: 'anglerfish',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 1.4 * speedMultiplier;
      stalkPivot.rotation.z = Math.sin(elapsed * 2.1) * 0.14;
      stalkPivot.rotation.x = Math.cos(elapsed * 1.6) * 0.08;
      escaMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 3.4) * 0.75;
      finL.rotation.y = Math.PI * 0.35 + Math.sin(elapsed * f * 2.0) * 0.25;
      finR.rotation.y = -Math.PI * 0.35 - Math.sin(elapsed * f * 2.0) * 0.25;
      tailFin.rotation.y = Math.PI / 2 + Math.sin(elapsed * f) * 0.22;
    },
  };
}

export function createReefFishRig(primaryHex: string, accentHex: string): AnimatedAnimalRig {
  const group = new THREE.Group();
  const bodyMat = makeMaterial(primaryHex, 0.35, 0.12);
  const stripeMat = makeMaterial(accentHex, 0.45, 0.05);
  const eyeMat = makeMaterial('#090d16', 0.1, 0.2);

  // 1. Compressed oval body
  const bodyGeo = new THREE.SphereGeometry(0.22, 14, 12);
  bodyGeo.scale(0.48, 0.85, 1.55);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  // 2. Accent band
  const bandGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.1, 14);
  bandGeo.rotateX(Math.PI / 2);
  bandGeo.scale(0.75, 1.25, 1);
  const band = new THREE.Mesh(bandGeo, stripeMat);
  band.position.z = 0.06;
  group.add(band);

  // 3. Dorsal fin
  const dorsalGeo = new THREE.ConeGeometry(0.06, 0.2, 4);
  dorsalGeo.scale(0.35, 1, 2.2);
  const dorsal = new THREE.Mesh(dorsalGeo, stripeMat);
  dorsal.position.set(0, 0.19, -0.02);
  dorsal.rotation.x = -0.3;
  group.add(dorsal);

  // 4. Tail fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.3);
  const tailGeo = new THREE.ConeGeometry(0.14, 0.22, 4);
  tailGeo.scale(0.25, 1.2, 1);
  tailGeo.rotateX(-Math.PI / 2);
  const tail = new THREE.Mesh(tailGeo, stripeMat);
  tail.position.z = -0.08;
  tailPivot.add(tail);
  group.add(tailPivot);

  // 5. Eyes
  const eyeGeo = new THREE.SphereGeometry(0.03, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.085, 0.05, 0.2);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(-0.085, 0.05, 0.2);
  group.add(eyeL, eyeR);

  return {
    group,
    modelType: 'reef-fish',
    update: (elapsed, _delta, speedMultiplier = 1) => {
      const f = 6.5 * speedMultiplier;
      tailPivot.rotation.y = Math.sin(elapsed * f) * 0.42;
      group.rotation.y = Math.sin(elapsed * f - 0.5) * 0.06;
    },
  };
}

export function createAnimalRig(
  type: AnimalModelType,
  primaryHex: string,
  accentHex: string,
  options?: { withPointLight?: boolean },
): AnimatedAnimalRig {
  switch (type) {
    case 'shark':
      return createSharkRig(primaryHex, accentHex);
    case 'manta-ray':
      return createMantaRayRig(primaryHex, accentHex);
    case 'jellyfish':
      return createJellyfishRig(primaryHex, accentHex);
    case 'sea-turtle':
      return createSeaTurtleRig(primaryHex, accentHex);
    case 'whale':
      return createWhaleRig(primaryHex, accentHex);
    case 'anglerfish':
      return createAnglerfishRig(primaryHex, accentHex, options?.withPointLight);
    case 'reef-fish':
    default:
      return createReefFishRig(primaryHex, accentHex);
  }
}
