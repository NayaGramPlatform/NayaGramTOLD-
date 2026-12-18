import * as THREE from 'three';
import {
  AccessoryId,
  BackpackStyleId,
  CharacterAnimState,
  CharacterCustomization,
  CharacterExpression,
  CharacterId,
  CharacterProfile,
  GraphicsQuality,
  HairStyleId,
  OutfitPalette,
  ShoeStyleId,
} from '../types';
import { getDefaultCustomizationForCharacter } from '../storage/gameSave';
import { createContactShadowTexture, getCharacterPBRMaps } from './materials';
import { buildCharacterAnimationClips } from './characterAnimations';

export interface CharacterRig {
  characterId: CharacterId;
  root: THREE.Group;
  bodyPivot: THREE.Group;
  skeleton: THREE.Skeleton;
  bones: THREE.Bone[];
  hips: THREE.Bone;
  spine: THREE.Bone;
  chest: THREE.Bone;
  headGroup: THREE.Bone;
  leftArm: THREE.Bone;
  leftElbow: THREE.Bone;
  rightArm: THREE.Bone;
  rightElbow: THREE.Bone;
  leftLeg: THREE.Bone;
  leftKnee: THREE.Bone;
  rightLeg: THREE.Bone;
  rightKnee: THREE.Bone;
  mixer: THREE.AnimationMixer;
  actions: Record<CharacterAnimState, THREE.AnimationAction>;
  currentState: CharacterAnimState;
  cloak: THREE.Mesh;
  lanternMesh: THREE.Mesh;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouthUpper: THREE.Mesh;
  mouthLower: THREE.Mesh;
  shieldRing: THREE.Mesh;
  landingRing: THREE.Mesh;
}

function buildDetailedHairAndHeadwear(
  hairStyle: HairStyleId,
  hairMat: THREE.MeshStandardMaterial,
  clothPrimary: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial,
  metalMat: THREE.MeshStandardMaterial,
  segs: number
): THREE.Group {
  const g = new THREE.Group();

  if (hairStyle === 'modest_wrap') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, segs, segs, 0, Math.PI * 2, 0, Math.PI * 0.72),
      clothPrimary
    );
    cap.position.set(0, 0.145, -0.012);
    cap.rotation.x = -0.22;
    cap.castShadow = true;

    const foldBand = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.022, 8, segs), accentMat);
    foldBand.position.set(0, 0.16, 0.028);
    foldBand.rotation.x = 1.15;

    const backDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.175, 0.24, segs), clothPrimary);
    backDrape.position.set(0, 0.02, -0.055);
    backDrape.rotation.x = 0.14;
    backDrape.castShadow = true;

    const frontTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.035), accentMat);
    frontTail.position.set(0.08, -0.04, 0.09);
    frontTail.rotation.z = -0.22;
    frontTail.rotation.x = -0.1;

    g.add(cap, foldBand, backDrape, frontTail);
    return g;
  }

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.148, segs, segs, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat
  );
  crown.position.set(0, 0.155, -0.014);
  crown.rotation.x = -0.22;
  crown.castShadow = true;
  g.add(crown);

  const nape = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.11, segs), hairMat);
  nape.position.set(0, 0.085, -0.052);
  g.add(nape);

  if (hairStyle === 'swept') {
    const sweepMain = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.11), hairMat);
    sweepMain.position.set(0.02, 0.255, 0.075);
    sweepMain.rotation.z = -0.22;
    sweepMain.rotation.x = 0.16;
    const lockSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.08), hairMat);
    lockSide.position.set(-0.115, 0.205, 0.06);
    lockSide.rotation.z = 0.28;
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 8), hairMat);
    crest.position.set(0.05, 0.285, 0.03);
    crest.rotation.x = 0.55;
    g.add(sweepMain, lockSide, crest);
  } else if (hairStyle === 'tech_spiky') {
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 6), hairMat);
      spike.position.set(i * 0.042, 0.27 - Math.abs(i) * 0.01, 0.04 - Math.abs(i) * 0.015);
      spike.rotation.x = 0.35 + (i % 2) * 0.12;
      spike.rotation.z = -i * 0.18;
      g.add(spike);
    }
    const earPiece = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 10), accentMat);
    earPiece.rotation.z = Math.PI / 2;
    earPiece.position.set(0.145, 0.135, 0.0);
    g.add(earPiece);
  } else if (hairStyle === 'braided') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.014, 8, segs), accentMat);
    band.position.set(0, 0.195, 0.01);
    band.rotation.x = 1.25;
    const braidBase = new THREE.Group();
    braidBase.position.set(-0.08, 0.08, -0.09);
    braidBase.rotation.z = 0.12;
    for (let i = 0; i < 4; i++) {
      const link = new THREE.Mesh(new THREE.SphereGeometry(0.036 - i * 0.005, 8, 8), hairMat);
      link.position.y = -i * 0.052;
      braidBase.add(link);
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.007, 6, 10), metalMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.y = -0.18;
    braidBase.add(tie);
    g.add(band, braidBase);
  } else if (hairStyle === 'short_crop') {
    // Textured contemporary Bangladeshi architect hairstyle (Nabil)
    const waveCrown = new THREE.Mesh(new THREE.SphereGeometry(0.138, 12, 10), hairMat);
    waveCrown.scale.set(1.06, 0.56, 1.04);
    waveCrown.position.set(0, 0.258, 0.012);
    const frontCurl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.044, 0.072), hairMat);
    frontCurl.position.set(0.015, 0.246, 0.088);
    frontCurl.rotation.x = 0.22;
    frontCurl.rotation.z = -0.08;
    g.add(waveCrown, frontCurl);
  } else {
    const bang = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.08), hairMat);
    bang.position.set(0, 0.24, 0.075);
    bang.rotation.x = 0.22;
    g.add(bang);
  }

  return g;
}

function buildFootwear(
  shoeStyle: ShoeStyleId,
  side: -1 | 1,
  secondaryMat: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial,
  metalMat: THREE.MeshStandardMaterial
): THREE.Group {
  const foot = new THREE.Group();
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.08 });

  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.032, 0.215), soleMat);
  sole.position.set(0, -0.062, 0.035);
  sole.castShadow = true;
  foot.add(sole);

  if (shoeStyle === 'runner_sneakers') {
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.056, 0.195), accentMat);
    upper.position.set(0, -0.024, 0.032);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.016, 0.12), metalMat);
    stripe.position.set(0, -0.025, 0.02);
    foot.add(upper, stripe);
  } else if (shoeStyle === 'ranger_greaves') {
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.14, 10), secondaryMat);
    boot.position.set(0, 0.01, 0.0);
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.052, 0.19), secondaryMat);
    toe.position.set(0, -0.026, 0.032);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.025), metalMat);
    buckle.position.set(side * 0.058, 0.03, 0.01);
    foot.add(boot, toe, buckle);
  } else {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.078, 0.2), secondaryMat);
    boot.position.set(0, -0.014, 0.03);
    const toeCap = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.042, 0.065), metalMat);
    toeCap.position.set(0, -0.028, 0.102);
    foot.add(boot, toeCap);
  }

  return foot;
}

function buildBackpack(
  backpackStyle: BackpackStyleId,
  primaryMat: THREE.MeshStandardMaterial,
  secondaryMat: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial,
  metalMat: THREE.MeshStandardMaterial
): THREE.Group | null {
  if (backpackStyle === 'none') return null;
  const pack = new THREE.Group();
  pack.position.set(0, 0.17, -0.155);

  if (backpackStyle === 'tech_jetpack') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.11), secondaryMat);
    core.castShadow = true;
    pack.add(core);
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 10), metalMat);
      pod.position.set(s * 0.11, -0.02, -0.02);
      const glow = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.07, 8), accentMat);
      glow.rotation.x = Math.PI;
      glow.position.set(s * 0.11, -0.16, -0.02);
      pack.add(pod, glow);
    }
  } else if (backpackStyle === 'builder_toolkit') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.12), secondaryMat);
    box.castShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.126), accentMat);
    trim.position.y = 0.09;
    const rollTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), metalMat);
    rollTube.rotation.z = Math.PI / 2;
    rollTube.position.set(0, 0.17, -0.01);
    pack.add(box, trim, rollTube);
  } else if (backpackStyle === 'field_notebook_pack') {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.26, 0.1), primaryMat);
    bag.castShadow = true;
    const journal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.035), accentMat);
    journal.position.set(0, -0.02, -0.055);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.26, 0.04), metalMat);
    strap.position.set(0, 0, -0.045);
    pack.add(bag, journal, strap);
  } else {
    const main = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 0.12), secondaryMat);
    main.castShadow = true;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 10), accentMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 0.17, -0.01);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.02), metalMat);
    buckle.position.set(0, 0.02, -0.065);
    pack.add(main, roll, buckle);
  }

  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.21), secondaryMat);
    strap.position.set(s * 0.12, 0.02, 0.12);
    pack.add(strap);
  }

  return pack;
}

export function buildCharacterRig(
  profile: CharacterProfile,
  outfit: OutfitPalette,
  accessory: AccessoryId = profile.defaultAccessory,
  customization?: CharacterCustomization,
  quality: GraphicsQuality = 'medium'
): CharacterRig {
  const custom = customization ?? getDefaultCustomizationForCharacter(profile.id);
  const isLow = quality === 'low';
  const segs = isLow ? 10 : quality === 'high' ? 20 : 14;
  const pbr = isLow ? null : getCharacterPBRMaps();

  const root = new THREE.Group();
  root.name = `qs_character_${profile.id}`;
  const bodyPivot = new THREE.Group();
  bodyPivot.name = 'bodyPivot';
  root.add(bodyPivot);

  const skinColor = custom.skinToneHex || profile.skinToneHex;
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinColor,
    roughness: 0.54,
    metalness: 0.02,
    sheen: isLow ? 0 : 0.24,
    sheenRoughness: 0.65,
    bumpMap: pbr?.skinBump ?? null,
    bumpScale: isLow ? 0 : 0.004,
  });

  const primaryMat = new THREE.MeshStandardMaterial({
    color: outfit.primary,
    roughness: 0.52,
    metalness: 0.12,
    bumpMap: pbr?.fabricBump ?? null,
    bumpScale: isLow ? 0 : 0.014,
    roughnessMap: pbr?.fabricRoughness ?? null,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: outfit.secondary,
    roughness: 0.6,
    metalness: 0.14,
    bumpMap: pbr?.fabricBump ?? null,
    bumpScale: isLow ? 0 : 0.012,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accent,
    roughness: 0.28,
    metalness: 0.4,
    emissive: outfit.accent,
    emissiveIntensity: 0.18,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: outfit.metal,
    roughness: 0.18,
    metalness: 0.88,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: profile.hairColorHex,
    roughness: 0.48,
    metalness: 0.1,
    bumpMap: pbr?.hairBump ?? null,
    bumpScale: isLow ? 0 : 0.015,
  });

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: profile.eyeColorHex, roughness: 0.18 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x070c17, roughness: 0.1 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xa8645c, roughness: 0.45 });

  // 1. Contact Ground Shadow & Landing Shockwave Ring
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.64,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  const landingRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.68, 24),
    new THREE.MeshBasicMaterial({
      color: outfit.accent,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    })
  );
  landingRing.rotation.x = -Math.PI / 2;
  landingRing.position.y = 0.035;
  root.add(landingRing);

  // 2. Skeletal Bone Hierarchy (THREE.Bone + THREE.Skeleton)
  const hips = new THREE.Bone();
  hips.name = 'hips';
  hips.position.set(0, 0.86, 0);
  bodyPivot.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.16, segs), secondaryMat);
  pelvisMesh.position.y = 0.03;
  pelvisMesh.castShadow = !isLow;
  hips.add(pelvisMesh);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.055, segs), metalMat);
  belt.position.y = 0.095;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.03), accentMat);
  buckle.position.set(0, 0.095, 0.152);
  hips.add(belt, buckle);

  // 3. Skeletal Legs (Hips Bone -> Thigh Bone -> Knee Bone -> Shin & Footwear)
  const buildLeg = (side: -1 | 1) => {
    const legBone = new THREE.Bone();
    legBone.name = side < 0 ? 'leftUpLeg' : 'rightUpLeg';
    legBone.position.set(side * 0.105, -0.02, 0);

    const trouserScale = custom.outfitStyle === 'tunic_modest' ? 1.08 : 1.0;
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072 * trouserScale, 0.058 * trouserScale, 0.39, segs),
      secondaryMat
    );
    thigh.position.y = -0.195;
    thigh.castShadow = !isLow;
    legBone.add(thigh);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), accentMat);
    kneePad.position.set(0, -0.39, 0.015);
    legBone.add(kneePad);

    const kneeBone = new THREE.Bone();
    kneeBone.name = side < 0 ? 'leftLeg' : 'rightLeg';
    kneeBone.position.set(0, -0.39, 0);
    legBone.add(kneeBone);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.046, 0.37, segs),
      secondaryMat
    );
    shin.position.y = -0.185;
    shin.castShadow = !isLow;
    kneeBone.add(shin);

    const footwear = buildFootwear(custom.shoeStyle, side, secondaryMat, accentMat, metalMat);
    footwear.position.set(0, -0.37, 0);
    kneeBone.add(footwear);

    hips.add(legBone);
    return { legBone, kneeBone };
  };

  const leftLegBuilt = buildLeg(-1);
  const rightLegBuilt = buildLeg(1);

  // 4. Spine & Chest Bones
  const spine = new THREE.Bone();
  spine.name = 'spine';
  spine.position.set(0, 0.1, 0);
  hips.add(spine);

  const abdomen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.145, 0.19, segs),
    primaryMat
  );
  abdomen.position.y = 0.095;
  abdomen.castShadow = !isLow;
  spine.add(abdomen);

  const chest = new THREE.Bone();
  chest.name = 'chest';
  chest.position.set(0, 0.19, 0);
  spine.add(chest);

  const chestTopR = custom.outfitStyle === 'tech_vest' ? 0.195 : 0.185;
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(chestTopR, 0.155, 0.32, segs),
    primaryMat
  );
  torso.position.y = 0.16;
  torso.scale.set(1.16, 1, 0.78);
  torso.castShadow = !isLow;
  chest.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 8, segs), accentMat);
  collar.rotation.x = Math.PI / 2 + 0.15;
  collar.position.set(0, 0.315, 0.015);
  chest.add(collar);

  const frontPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.022), accentMat);
  frontPlacket.position.set(0, 0.165, 0.142);
  chest.add(frontPlacket);

  if (custom.outfitStyle === 'tunic_modest') {
    const tunicSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.235, 0.36, segs),
      primaryMat
    );
    tunicSkirt.position.y = -0.14;
    tunicSkirt.scale.set(1.12, 1, 0.85);
    tunicSkirt.castShadow = !isLow;
    hips.add(tunicSkirt);
  } else if (custom.outfitStyle === 'adventurer' || custom.outfitStyle === 'ranger_parka') {
    for (const s of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.2, 0.028), secondaryMat);
      lapel.position.set(s * 0.065, 0.2, 0.135);
      lapel.rotation.z = s * 0.14;
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.025), secondaryMat);
      pocket.position.set(s * 0.095, 0.08, 0.132);
      chest.add(lapel, pocket);
    }
  } else if (custom.outfitStyle === 'tech_vest') {
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.05), secondaryMat);
    chestPlate.position.set(0, 0.19, 0.13);
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), accentMat);
    coreGem.position.set(0, 0.2, 0.158);
    chest.add(chestPlate, coreGem);
  } else if (custom.outfitStyle === 'builder_rig') {
    // Bangladeshi architect utility vest / pocket sash
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.26, 0.03), secondaryMat);
    sash.position.set(0, 0.12, 0.132);
    const draftPocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.035), accentMat);
    draftPocket.position.set(0, 0.06, 0.145);
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), metalMat);
    emblem.position.set(0.09, 0.23, 0.145);
    chest.add(sash, draftPocket, emblem);
  }

  const cloakGeo = new THREE.BoxGeometry(0.28, 0.44, 0.024);
  cloakGeo.translate(0, -0.22, -0.01);
  const cloak = new THREE.Mesh(cloakGeo, secondaryMat);
  cloak.position.set(0, 0.3, -0.135);
  cloak.visible = custom.outfitStyle === 'adventurer' || custom.outfitStyle === 'tunic_modest';
  chest.add(cloak);

  const backpack = buildBackpack(custom.backpackStyle, primaryMat, secondaryMat, accentMat, metalMat);
  if (backpack) chest.add(backpack);

  // 5. Skeletal Arms (Shoulder Bone -> Upper Arm -> Elbow Bone -> Forearm -> Sculpted Hand)
  const buildArm = (side: -1 | 1) => {
    const armBone = new THREE.Bone();
    armBone.name = side < 0 ? 'leftArm' : 'rightArm';
    armBone.position.set(side * 0.235, 0.29, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), primaryMat);
    armBone.add(shoulderCap);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.25, segs), primaryMat);
    upperArm.position.y = -0.125;
    upperArm.castShadow = !isLow;
    armBone.add(upperArm);

    const elbowBone = new THREE.Bone();
    elbowBone.name = side < 0 ? 'leftForeArm' : 'rightForeArm';
    elbowBone.position.set(0, -0.25, 0);
    armBone.add(elbowBone);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.036, 0.23, segs),
      custom.outfitStyle === 'builder_rig' ? skinMat : secondaryMat
    );
    forearm.position.y = -0.115;
    forearm.castShadow = !isLow;
    elbowBone.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.038, 10), accentMat);
    cuff.position.y = -0.21;
    elbowBone.add(cuff);

    const hand = new THREE.Group();
    hand.position.y = -0.26;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.072, 0.036), skinMat);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.02), skinMat);
    thumb.position.set(-side * 0.028, 0.01, 0.02);
    thumb.rotation.z = side * 0.45;
    hand.add(palm, thumb);
    elbowBone.add(hand);

    chest.add(armBone);
    return { armBone, elbowBone };
  };

  const leftArmBuilt = buildArm(-1);
  const rightArmBuilt = buildArm(1);

  const lanternMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.058, 0),
    new THREE.MeshStandardMaterial({
      color: outfit.accent,
      emissive: outfit.accent,
      emissiveIntensity: 1.0,
      roughness: 0.15,
      metalness: 0.3,
    })
  );
  lanternMesh.position.set(0, -0.32, 0.05);
  rightArmBuilt.elbowBone.add(lanternMesh);

  // 6. Neck & Skeletal Head Bone + Detailed Facial Sculpture
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.095, 12), skinMat);
  neck.name = 'neckMesh';
  neck.position.set(0, 0.345, 0);
  chest.add(neck);

  const headGroup = new THREE.Bone();
  headGroup.name = 'head';
  headGroup.position.set(0, 0.39, 0);
  chest.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.14, segs, segs), skinMat);
  cranium.position.y = 0.135;
  cranium.scale.set(0.94, 1.08, 0.98);
  cranium.castShadow = !isLow;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), skinMat);
  jaw.position.set(0, 0.058, 0.025);
  jaw.scale.set(0.95, 0.72, 0.96);
  headGroup.add(jaw);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.052, 8), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.115, 0.135);
  headGroup.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), skinMat);
    ear.scale.set(0.45, 1.15, 0.75);
    ear.position.set(s * 0.132, 0.125, -0.005);
    headGroup.add(ear);
  }

  const buildEye = (side: -1 | 1) => {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.048, 0.142, 0.118);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), scleraMat);
    sclera.scale.set(1.05, 0.85, 0.65);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), irisMat);
    iris.position.set(0, 0, 0.011);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 8), pupilMat);
    pupil.position.set(0, 0, 0.02);
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.0032, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(0.004, 0.005, 0.024);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.027, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    lid.scale.set(1.08, 0.9, 0.7);
    lid.position.set(0, 0.004, 0.002);

    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.005, 0.012), hairMat);
    lash.position.set(0, 0.017, 0.012);

    eyeGrp.add(sclera, iris, pupil, glint, lid, lash);
    headGroup.add(eyeGrp);
    return { eyeGrp, lid };
  };

  const leftEyeBuilt = buildEye(-1);
  const rightEyeBuilt = buildEye(1);

  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.009, 0.014), hairMat);
  leftBrow.position.set(-0.048, 0.178, 0.125);
  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.009, 0.014), hairMat);
  rightBrow.position.set(0.048, 0.178, 0.125);
  headGroup.add(leftBrow, rightBrow);

  const mouthUpper = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.007, 0.014), lipMat);
  mouthUpper.position.set(0, 0.068, 0.12);
  const mouthLower = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.014), lipMat);
  mouthLower.position.set(0, 0.06, 0.118);
  headGroup.add(mouthUpper, mouthLower);

  const hairGroup = buildDetailedHairAndHeadwear(
    custom.hairStyle,
    hairMat,
    primaryMat,
    accentMat,
    metalMat,
    segs
  );
  headGroup.add(hairGroup);

  if (accessory === 'satchel') {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.014, 8, 20), metalMat);
    strap.rotation.y = Math.PI / 2;
    strap.rotation.z = 0.48;
    strap.position.set(0, 0.14, 0);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.14), secondaryMat);
    bag.position.set(-0.2, 0.02, -0.02);
    hips.add(bag);
    chest.add(strap);
  } else if (accessory === 'compass') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.036, 10), metalMat);
    band.position.set(0, -0.17, 0);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.016, 10), accentMat);
    dial.rotation.z = Math.PI / 2;
    dial.position.set(-0.045, -0.17, 0);
    leftArmBuilt.elbowBone.add(band, dial);
  } else if (accessory === 'holo_visor') {
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.042, 16, 1, true, -0.8, 1.6),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
      })
    );
    visor.position.set(0, 0.142, 0.018);
    headGroup.add(visor);
  } else if (accessory === 'climbing_hook') {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 14), accentMat);
    coil.position.set(0.155, 0.04, 0.04);
    coil.rotation.y = Math.PI / 2;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI * 1.4), metalMat);
    hook.position.set(0.16, -0.02, 0.04);
    hips.add(coil, hook);
  } else if (accessory === 'cape_clasp') {
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), metalMat);
    brooch.scale.set(1, 1, 0.45);
    brooch.position.set(0, 0.3, 0.148);
    chest.add(brooch);
  }

  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.018, 8, 32),
    new THREE.MeshBasicMaterial({
      color: outfit.accent,
      transparent: true,
      opacity: 0.34,
    })
  );
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 0.09;
  root.add(shieldRing);

  // Register full THREE.Skeleton & bind THREE.AnimationMixer + named AnimationClips
  const bones: THREE.Bone[] = [
    hips,
    spine,
    chest,
    headGroup,
    leftArmBuilt.armBone,
    leftArmBuilt.elbowBone,
    rightArmBuilt.armBone,
    rightArmBuilt.elbowBone,
    leftLegBuilt.legBone,
    leftLegBuilt.kneeBone,
    rightLegBuilt.legBone,
    rightLegBuilt.kneeBone,
  ];
  const skeleton = new THREE.Skeleton(bones);
  skeleton.calculateInverses();

  const mixer = new THREE.AnimationMixer(bodyPivot);
  const clips = buildCharacterAnimationClips(profile.id);
  const actions = {} as Record<CharacterAnimState, THREE.AnimationAction>;
  (Object.keys(clips) as CharacterAnimState[]).forEach((key) => {
    const act = mixer.clipAction(clips[key]);
    if (key === 'land' || key === 'interact' || key === 'pickup') {
      act.setLoop(THREE.LoopRepeat, Infinity);
    }
    actions[key] = act;
  });

  actions.idle.play();

  return {
    characterId: profile.id,
    root,
    bodyPivot,
    skeleton,
    bones,
    hips,
    spine,
    chest,
    headGroup,
    leftArm: leftArmBuilt.armBone,
    leftElbow: leftArmBuilt.elbowBone,
    rightArm: rightArmBuilt.armBone,
    rightElbow: rightArmBuilt.elbowBone,
    leftLeg: leftLegBuilt.legBone,
    leftKnee: leftLegBuilt.kneeBone,
    rightLeg: rightLegBuilt.legBone,
    rightKnee: rightLegBuilt.kneeBone,
    mixer,
    actions,
    currentState: 'idle',
    cloak,
    lanternMesh,
    leftEye: leftEyeBuilt.eyeGrp,
    rightEye: rightEyeBuilt.eyeGrp,
    leftEyelid: leftEyeBuilt.lid,
    rightEyelid: rightEyeBuilt.lid,
    leftBrow,
    rightBrow,
    mouthUpper,
    mouthLower,
    shieldRing,
    landingRing,
  };
}

export interface CharacterAnimOptions {
  landingPulse?: number;
  interactPulse?: number;
  animState?: CharacterAnimState;
  expression?: CharacterExpression;
  lipSyncWeight?: number;
  dt?: number;
}

export function applyFacialExpression(
  rig: CharacterRig,
  expression: CharacterExpression,
  time: number,
  lipSyncWeight = 0,
  reducedMotion = false
): void {
  const blinkCycle = time % 3.8;
  const blinkFactor = reducedMotion ? 0 : blinkCycle > 3.66 ? 1 : 0;
  rig.leftEyelid.rotation.x = THREE.MathUtils.lerp(
    rig.leftEyelid.rotation.x,
    -0.45 + blinkFactor * 1.15,
    0.35
  );
  rig.rightEyelid.rotation.x = THREE.MathUtils.lerp(
    rig.rightEyelid.rotation.x,
    -0.45 + blinkFactor * 1.15,
    0.35
  );

  let browY = 0.178;
  let browTilt = 0;
  let smileCurve = 0;
  let mouthOpen = lipSyncWeight * 0.018;

  switch (expression) {
    case 'happy':
      browY = 0.184;
      browTilt = -0.08;
      smileCurve = 0.12;
      break;
    case 'curious':
      browY = 0.185;
      browTilt = 0.18;
      smileCurve = 0.04;
      break;
    case 'surprised':
      browY = 0.192;
      browTilt = 0;
      mouthOpen = Math.max(mouthOpen, 0.016);
      break;
    case 'focused':
      browY = 0.172;
      browTilt = 0.22;
      break;
    case 'thoughtful':
      browY = 0.176;
      browTilt = -0.14;
      break;
    case 'friendly':
      browY = 0.182;
      smileCurve = 0.1;
      break;
    default:
      break;
  }

  rig.leftBrow.position.y = THREE.MathUtils.lerp(rig.leftBrow.position.y, browY, 0.2);
  rig.rightBrow.position.y = THREE.MathUtils.lerp(
    rig.rightBrow.position.y,
    expression === 'curious' ? browY + 0.006 : browY,
    0.2
  );
  rig.leftBrow.rotation.z = THREE.MathUtils.lerp(rig.leftBrow.rotation.z, browTilt, 0.2);
  rig.rightBrow.rotation.z = THREE.MathUtils.lerp(rig.rightBrow.rotation.z, -browTilt, 0.2);

  rig.mouthUpper.position.y = 0.068 + mouthOpen * 0.35;
  rig.mouthLower.position.y = 0.06 - mouthOpen;
  rig.mouthUpper.rotation.z = smileCurve * 0.4;
  rig.mouthLower.rotation.z = -smileCurve * 0.4;
}

export function animateCharacterRig(
  rig: CharacterRig,
  time: number,
  speedFactor: number,
  isJumping: boolean,
  leanX: number,
  reducedMotion: boolean,
  options?: CharacterAnimOptions
): void {
  const dt = Math.min(0.05, Math.max(0.001, options?.dt ?? 0.016));
  const landingPulse = options?.landingPulse ?? 0;
  const interactPulse = options?.interactPulse ?? 0;
  const lipSyncWeight = options?.lipSyncWeight ?? 0;
  const expression = options?.expression ?? (interactPulse > 0.2 ? 'happy' : 'friendly');

  const explicitState = options?.animState;
  const targetState: CharacterAnimState =
    explicitState ??
    (isJumping
      ? 'jump'
      : landingPulse > 0.28
        ? 'land'
        : interactPulse > 0.25
          ? 'celebrate'
          : speedFactor > 1.25
            ? 'sprint'
            : speedFactor > 0.65
              ? 'run'
              : speedFactor > 0.08
                ? 'walk'
                : 'idle');

  applyFacialExpression(rig, expression, time, lipSyncWeight, reducedMotion);

  if (reducedMotion) {
    rig.hips.position.y = 0.86;
    rig.spine.rotation.set(0, 0, 0);
    rig.leftLeg.rotation.set(0, 0, 0);
    rig.rightLeg.rotation.set(0, 0, 0);
    rig.leftKnee.rotation.set(0, 0, 0);
    rig.rightKnee.rotation.set(0, 0, 0);
    rig.leftArm.rotation.set(0, 0, 0.08);
    rig.rightArm.rotation.set(0, 0, -0.08);
    (rig.landingRing.material as THREE.MeshBasicMaterial).opacity = 0;
    return;
  }

  // Real THREE.AnimationMixer crossFadeTo state transitions
  if (targetState !== rig.currentState) {
    const prevAction = rig.actions[rig.currentState];
    const nextAction = rig.actions[targetState] ?? rig.actions.idle;
    if (prevAction && nextAction && prevAction !== nextAction) {
      nextAction.reset();
      nextAction.enabled = true;
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.play();
      const fadeDuration =
        targetState === 'jump' || targetState === 'land' ? 0.12 : 0.22;
      prevAction.crossFadeTo(nextAction, fadeDuration, true);
    }
    rig.currentState = targetState;
  }

  // Dynamic playback speed tuning for locomotion clips
  const activeAct = rig.actions[rig.currentState];
  if (
    activeAct &&
    (rig.currentState === 'walk' ||
      rig.currentState === 'run' ||
      rig.currentState === 'sprint')
  ) {
    const scale = THREE.MathUtils.clamp(0.75 + speedFactor * 0.45, 0.75, 1.5);
    activeAct.setEffectiveTimeScale(scale);
  }

  rig.mixer.update(dt);

  // Subtle reactive overlays: landing squash ring, body tilt, cloak flutter, accessories
  const squash = Math.max(landingPulse, targetState === 'land' ? 0.5 : 0) * 0.12;
  rig.bodyPivot.scale.set(1 + squash * 0.7, 1 - squash, 1 + squash * 0.7);
  rig.bodyPivot.rotation.z = THREE.MathUtils.lerp(rig.bodyPivot.rotation.z, leanX * 0.16, 0.2);

  const ringMat = rig.landingRing.material as THREE.MeshBasicMaterial;
  if (landingPulse > 0.02) {
    rig.landingRing.scale.setScalar(1 + (1 - landingPulse) * 1.45);
    ringMat.opacity = landingPulse * 0.65;
  } else {
    ringMat.opacity = 0;
  }

  rig.cloak.rotation.x = 0.08 + speedFactor * 0.34 + Math.sin(time * 4.8) * 0.04;
  rig.lanternMesh.rotation.y = time * 1.8;
  rig.shieldRing.rotation.z = time * 0.9;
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

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 3.2), hullMat);
  chassis.position.y = 0.52;
  chassis.castShadow = true;
  craft.add(chassis);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.3, 6), trimMat);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.y = Math.PI / 6;
  nose.scale.set(1.15, 1, 0.42);
  nose.position.set(0, 0.5, 2.2);
  nose.castShadow = true;
  craft.add(nose);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), canopyMat);
  canopy.scale.set(0.85, 0.55, 1.45);
  canopy.position.set(0, 0.85, 0.25);
  craft.add(canopy);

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

  const underglow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 2.6), glowMat);
  underglow.position.set(0, 0.28, 0);
  craft.add(underglow);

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
