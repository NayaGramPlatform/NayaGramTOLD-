import * as THREE from 'three';
import { AccessoryId, CharacterProfile, OutfitPalette } from '../types';
import { createContactShadowTexture } from './materials';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cloak: THREE.Mesh;
  lanternMesh: THREE.Mesh;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  shieldRing: THREE.Mesh;
  landingRing: THREE.Mesh;
}

export function buildCharacterRig(
  profile: CharacterProfile,
  outfit: OutfitPalette,
  accessory: AccessoryId = 'satchel'
): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6b89c,
    roughness: 0.62,
    metalness: 0.04,
  });
  const primaryMat = new THREE.MeshStandardMaterial({
    color: outfit.primary,
    roughness: 0.45,
    metalness: 0.14,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: outfit.secondary,
    roughness: 0.52,
    metalness: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accent,
    roughness: 0.28,
    metalness: 0.35,
    emissive: outfit.accent,
    emissiveIntensity: 0.15,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: outfit.metal,
    roughness: 0.18,
    metalness: 0.9,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0b162a,
    roughness: 0.2,
    metalness: 0.1,
  });

  // 1. Contact Ground Shadow (anchored at ground level)
  const shadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.62,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  root.add(shadowPlane);

  // Landing shockwave ring (invisible unless landing from a jump)
  const landingRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    })
  );
  landingRing.rotation.x = -Math.PI / 2;
  landingRing.position.y = 0.04;
  root.add(landingRing);

  // 2. Articulated Left & Right Legs (hip pivot at y = 0.72)
  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.16, 0.72, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.48, 12), secondaryMat);
    upper.position.y = -0.24;
    upper.castShadow = true;
    legGroup.add(upper);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.28), metalMat);
    boot.position.set(0, -0.61, 0.04);
    boot.castShadow = true;
    legGroup.add(boot);

    return legGroup;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // 3. Sculpted Tunic Torso + Belt + Metallic Chest Emblem
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.78, 16), primaryMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), metalMat);
  belt.position.y = 0.82;
  bodyPivot.add(belt);

  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
  emblem.scale.set(1, 1, 0.42);
  emblem.position.set(0, 1.24, 0.28);
  bodyPivot.add(emblem);

  // 4. Flowing Cloak / Cape
  const cloakGeo = new THREE.BoxGeometry(0.54, 0.82, 0.05);
  cloakGeo.translate(0, -0.4, -0.02);
  const cloak = new THREE.Mesh(cloakGeo, secondaryMat);
  cloak.position.set(0, 1.44, -0.23);
  cloak.castShadow = true;
  bodyPivot.add(cloak);

  // 5. Left & Right Articulated Arms (shoulder pivot at y = 1.42)
  const buildArm = (side: -1 | 1) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.36, 1.42, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), accentMat);
    armGroup.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.48, 12), primaryMat);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
    hand.position.y = -0.52;
    armGroup.add(hand);

    return armGroup;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyPivot.add(leftArm, rightArm);

  // 6. Noor Lantern carried in Right Hand
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.1,
    roughness: 0.15,
    metalness: 0.2,
  });
  const lanternMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lanternMat);
  lanternMesh.position.set(0, -0.64, 0.12);
  rightArm.add(lanternMesh);

  // 7. Head + Expressive Eyes + Personalized Headgear
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.62, 0);
  bodyPivot.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 10), skinMat);
  neck.position.y = -0.04;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), skinMat);
  head.position.y = 0.18;
  head.castShadow = true;
  headGroup.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.08, 0.2, 0.21);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.08, 0.2, 0.21);
  headGroup.add(leftEye, rightEye);

  // Smile detail
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), eyeMat);
  smile.position.set(0, 0.13, 0.215);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  if (profile.headgear === 'kufi') {
    const kufi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.245, 0.14, 18),
      accentMat
    );
    kufi.position.y = 0.34;
    headGroup.add(kufi);
  } else if (profile.headgear === 'hijab') {
    const wrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.265, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.72),
      accentMat
    );
    wrap.position.set(0, 0.19, -0.02);
    wrap.rotation.x = -0.25;
    headGroup.add(wrap);
  } else if (profile.headgear === 'hood') {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.34, 16), secondaryMat);
    hood.position.set(0, 0.36, -0.03);
    hood.rotation.x = -0.18;
    headGroup.add(hood);
  } else {
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.028, 8, 24), metalMat);
    circlet.rotation.x = Math.PI / 2;
    circlet.position.y = 0.31;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), accentMat);
    gem.position.set(0, 0.33, 0.24);
    headGroup.add(circlet, gem);
  }

  // 8. Shield Aura Ring around base
  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.022, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.45,
    })
  );
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 0.12;
  root.add(shieldRing);

  // 9. Optional 3D Explorer Accessories
  if (accessory === 'satchel') {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 20), metalMat);
    strap.rotation.y = Math.PI / 2;
    strap.rotation.z = 0.42;
    strap.position.set(0, 1.12, 0);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.22), secondaryMat);
    bag.position.set(-0.34, 0.88, -0.04);
    bag.castShadow = true;
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.08), metalMat);
    clasp.position.set(-0.42, 0.9, -0.04);
    bodyPivot.add(strap, bag, clasp);
  } else if (accessory === 'compass') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 12), metalMat);
    band.position.set(0, -0.42, 0);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12), accentMat);
    dial.rotation.z = Math.PI / 2;
    dial.position.set(-0.1, -0.42, 0);
    leftArm.add(band, dial);
  } else if (accessory === 'cape_clasp') {
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), metalMat);
    brooch.scale.set(1, 1, 0.4);
    brooch.position.set(0, 1.44, 0.26);
    const pauldrons = [-1, 1].map((side) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 10), metalMat);
      p.position.set(side * 0.34, 1.48, 0);
      p.rotation.z = side * -0.25;
      return p;
    });
    bodyPivot.add(brooch, ...pauldrons);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cloak,
    lanternMesh,
    leftEye,
    rightEye,
    shieldRing,
    landingRing,
  };
}

export interface CharacterAnimOptions {
  landingPulse?: number; // 0..1 squash & ring wave
  interactPulse?: number; // 0..1 celebratory arm raise / wave
}

export function animateCharacterRig(
  rig: CharacterRig,
  time: number,
  speedFactor: number, // 0 = idle, 0.5 = walk, 1+ = run
  isJumping: boolean,
  leanX: number,
  reducedMotion: boolean,
  options?: CharacterAnimOptions
): void {
  const landingPulse = options?.landingPulse ?? 0;
  const interactPulse = options?.interactPulse ?? 0;

  if (reducedMotion) {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = 0;
    rig.rightArm.rotation.x = 0;
    rig.leftArm.rotation.z = 0;
    rig.rightArm.rotation.z = 0;
    rig.bodyPivot.position.y = 0;
    rig.bodyPivot.scale.set(1, 1, 1);
    rig.headGroup.rotation.y = 0;
    (rig.landingRing.material as THREE.MeshBasicMaterial).opacity = 0;
    return;
  }

  const moving = speedFactor > 0.08;
  const freq = moving ? 7.5 + speedFactor * 4.4 : 2.1;
  const strideAmp = moving ? 0.68 * Math.min(1.25, speedFactor) : 0.035;

  if (isJumping) {
    rig.leftLeg.rotation.x = 0.42;
    rig.rightLeg.rotation.x = -0.38;
    rig.leftArm.rotation.x = -0.72;
    rig.rightArm.rotation.x = -0.92;
    rig.leftArm.rotation.z = 0.18;
    rig.rightArm.rotation.z = -0.18;
  } else {
    const phase = time * freq;
    rig.leftLeg.rotation.x = Math.sin(phase) * strideAmp;
    rig.rightLeg.rotation.x = -Math.sin(phase) * strideAmp;
    rig.leftArm.rotation.x = -Math.sin(phase) * strideAmp * 0.85;
    rig.rightArm.rotation.x = Math.sin(phase) * strideAmp * 0.6 - (moving ? 0.25 : 0.1);
    rig.leftArm.rotation.z = 0.04;
    rig.rightArm.rotation.z = -0.04;
  }

  // Interaction / Celebration arm wave override
  if (interactPulse > 0.01) {
    const wave = Math.sin(time * 12) * 0.22;
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, -2.35 + wave, interactPulse);
    rig.leftArm.rotation.z = THREE.MathUtils.lerp(rig.leftArm.rotation.z, 0.35, interactPulse);
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, -1.8, interactPulse * 0.8);
  }

  // Landing squash-and-stretch + shockwave ring
  const squash = landingPulse * 0.14;
  rig.bodyPivot.scale.set(1 + squash * 0.85, 1 - squash, 1 + squash * 0.85);
  const ringMat = rig.landingRing.material as THREE.MeshBasicMaterial;
  if (landingPulse > 0.02) {
    const inv = 1 - landingPulse;
    rig.landingRing.scale.setScalar(1 + inv * 1.45);
    ringMat.opacity = landingPulse * 0.65;
  } else {
    ringMat.opacity = 0;
  }

  // Natural idle breathing, run forward tilt & head curiosity look
  rig.bodyPivot.position.y = moving
    ? Math.abs(Math.sin(time * freq)) * 0.075
    : Math.sin(time * 2.2) * 0.022;
  rig.bodyPivot.rotation.x = moving ? Math.min(0.14, speedFactor * 0.1) : 0;
  rig.bodyPivot.rotation.z = leanX * 0.22;
  rig.headGroup.rotation.y = moving ? leanX * -0.15 : Math.sin(time * 0.85) * 0.16;
  rig.headGroup.rotation.x = isJumping ? -0.1 : Math.sin(time * 1.6) * 0.03;

  rig.cloak.rotation.x = 0.1 + speedFactor * 0.38 + Math.sin(time * 5.2) * 0.05;
  rig.lanternMesh.rotation.y = time * 1.8;
  rig.shieldRing.rotation.z = time * 0.9;

  // Periodic friendly blink
  const blinkCycle = time % 4.2;
  const eyeScaleY = blinkCycle > 4.05 ? 0.15 : 1.0;
  rig.leftEye.scale.y = eyeScaleY;
  rig.rightEye.scale.y = eyeScaleY;
}

export function buildHoverGlider(
  outfit: OutfitPalette,
  overrideHullColor?: number,
  overrideGlowColor?: number
): THREE.Group {
  const craft = new THREE.Group();

  const hullColor = overrideHullColor ?? outfit.primary;
  const glowColor = overrideGlowColor ?? outfit.accent;

  const hullMat = new THREE.MeshStandardMaterial({
    color: hullColor,
    roughness: 0.26,
    metalness: 0.62,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: outfit.metal,
    roughness: 0.16,
    metalness: 0.92,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.3,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
  });

  // 1. Main sleek chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 3.2), hullMat);
  chassis.position.y = 0.52;
  chassis.castShadow = true;
  craft.add(chassis);

  // 2. Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.3, 6), trimMat);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.y = Math.PI / 6;
  nose.scale.set(1.15, 1, 0.42);
  nose.position.set(0, 0.5, 2.2);
  nose.castShadow = true;
  craft.add(nose);

  // 3. Cockpit glass canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), canopyMat);
  canopy.scale.set(0.85, 0.55, 1.45);
  canopy.position.set(0, 0.85, 0.25);
  craft.add(canopy);

  // 4 & 5. Side aerodynamic wings & thrusters
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 1.8), trimMat);
    wing.position.set(side * 1.1, 0.46, -0.2);
    wing.rotation.z = side * -0.14;
    wing.castShadow = true;
    craft.add(wing);

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.25, 14), hullMat);
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(side * 0.72, 0.54, -1.25);
    thruster.castShadow = true;
    craft.add(thruster);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.65, 12), glowMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(side * 0.72, 0.54, -2.05);
    craft.add(flame);
  }

  // 6. Underglow strip
  const underglow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 2.6), glowMat);
  underglow.position.set(0, 0.28, 0);
  craft.add(underglow);

  // 7. Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 4.4),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  craft.add(shadow);

  return craft;
}
