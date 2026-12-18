import * as THREE from 'three';
import { COSMOS_NODES, OASIS_NPCS } from '../data/worldContent';
import { CHARACTER_STORIES } from '../data/characterUniverse';
import { CharacterId, CreativeProp, CreativePropKind, GraphicsQuality } from '../types';
import {
  getDefaultCustomizationForCharacter,
  QS_CHARACTERS,
  QS_OUTFITS,
} from '../storage/gameSave';
import { buildCharacterRig, buildHoverGlider, CharacterRig } from './characterBuilder';
import { createGeometricTileTexture, createTrackTexture } from './materials';

export interface AdventureGateObject {
  group: THREE.Group;
  ring: THREE.Mesh;
  core: THREE.Mesh;
  kind: 'checkpoint' | 'finish';
  triggerDistance: number;
  index: number;
  triggered: boolean;
}

export interface AdventureWorldObjects {
  orbs: THREE.Mesh[];
  traps: THREE.Group[];
  arches: THREE.Group[];
  gates: AdventureGateObject[];
  trackTex: THREE.CanvasTexture;
}

export interface OpenWorldObjects {
  relics: { id: string; group: THREE.Group }[];
  npcGroups: { id: string; nameBn: string; nameEn: string; group: THREE.Group; ring: THREE.Mesh }[];
  allyGroups: { id: CharacterId; rig: CharacterRig; ring: THREE.Mesh }[];
}

export interface RacingRival {
  mesh: THREE.Group;
  angle: number;
  radiusOffset: number;
  baseAngularSpeed: number;
  lap: number;
}

export interface RacingWorldObjects {
  boostPads: { x: number; z: number; mesh: THREE.Mesh }[];
  checkpoints: { x: number; z: number; angle: number; ring: THREE.Mesh }[];
  rivals: RacingRival[];
  trackRadius: number;
  trackHalfWidth: number;
}

export interface PuzzleWorldObjects {
  pillars: { index: number; pedestal: THREE.Mesh; crystal: THREE.Mesh; halo: THREE.Mesh }[];
  portalCore: THREE.Mesh;
}

export interface CreativeWorldObjects {
  cursorGroup: THREE.Group;
  cursorRing: THREE.Mesh;
  cursorArrow: THREE.Mesh;
  placedRoot: THREE.Group;
}

export interface EducationWorldObjects {
  bodies: { id: string; mesh: THREE.Group; orbitRadius: number; orbitSpeed: number }[];
}

export interface MultiplayerWorldObjects {
  beacons: THREE.Mesh[];
  companionRig: CharacterRig;
}

function addHorizonPerimeter(scene: THREE.Scene, outerColor = 0x0a2540): void {
  const mountainMat = new THREE.MeshStandardMaterial({
    color: outerColor,
    roughness: 0.92,
    metalness: 0.05,
  });
  const count = 24;
  const geo = new THREE.ConeGeometry(16, 26, 6);
  const inst = new THREE.InstancedMesh(geo, mountainMat, count);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const dist = 88 + (i % 3) * 14;
    dummy.position.set(Math.cos(a) * dist, 9, Math.sin(a) * dist);
    const s = 0.85 + ((i * 7) % 10) * 0.06;
    dummy.scale.set(s * 1.2, s * (0.9 + (i % 3) * 0.25), s * 1.2);
    dummy.rotation.y = a + i * 0.4;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    c.setHex(i % 2 === 0 ? 0x0b2b4a : 0x0d3852);
    inst.setColorAt(i, c);
  }
  inst.computeBoundingSphere();
  scene.add(inst);
}

function buildCompositeTree(): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.88, metalness: 0.04 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.72, metalness: 0.06 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65, metalness: 0.08 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.2, 8), trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), leafMat);
  canopy1.position.y = 2.6;
  canopy1.castShadow = true;
  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), tipMat);
  canopy2.position.set(0.35, 3.25, 0.15);
  canopy2.castShadow = true;

  tree.add(canopy1, canopy2);
  return tree;
}

function buildCompositeMosqueSanctuary(): THREE.Group {
  const mosque = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2eef9, roughness: 0.42, metalness: 0.08 });
  const sapphireMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.45 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x0891b2,
    roughness: 0.24,
    metalness: 0.55,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.2,
  });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.18, metalness: 0.9 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.6, 9.5), wallMat);
  plinth.position.y = 0.3;
  plinth.receiveShadow = true;
  mosque.add(plinth);

  const hall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.0, 7.2), wallMat);
  hall.position.y = 2.6;
  hall.castShadow = true;
  hall.receiveShadow = true;
  mosque.add(hall);

  const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 0.6), sapphireMat);
  portalFrame.position.set(0, 2.15, 3.62);
  const portalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.4),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  portalGlow.position.set(0, 1.9, 3.94);
  mosque.add(portalFrame, portalGlow);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.5, 0.9, 24), cyanMat);
  drum.position.y = 5.05;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
    sapphireMat
  );
  dome.position.y = 5.45;
  dome.castShadow = true;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 10), silverMat);
  finial.position.y = 8.15;
  mosque.add(drum, dome, finial);

  for (const side of [-1, 1]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 7.8, 14), wallMat);
    shaft.position.set(side * 5.0, 4.2, 3.4);
    shaft.castShadow = true;
    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 0.3, 14), cyanMat);
    balcony.position.set(side * 5.0, 6.8, 3.4);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.4, 14), sapphireMat);
    cap.position.set(side * 5.0, 8.8, 3.4);
    mosque.add(shaft, balcony, cap);
  }

  return mosque;
}

export const ADVENTURE_CHECKPOINT_DISTANCES = [75, 155, 230] as const;
export const ADVENTURE_FINISH_DISTANCE = 290;

export function buildAdventureScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  initialDistance = 0
): AdventureWorldObjects {
  const groundTex = createGeometricTileTexture(renderer, '#071C36', '#06B6D4', '#10B981', 28, 28);
  const valley = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.85, metalness: 0.08 })
  );
  valley.rotation.x = -Math.PI / 2;
  valley.position.y = -0.04;
  valley.receiveShadow = true;
  scene.add(valley);

  addHorizonPerimeter(scene, 0x0b2948);

  const trackTex = createTrackTexture(renderer);
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 180),
    new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.4, metalness: 0.2 })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(0, 0.01, -60);
  runway.receiveShadow = true;
  scene.add(runway);

  // Scenery light arches along the path
  const arches: THREE.Group[] = [];
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.35, metalness: 0.55 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
  });

  for (let i = 0; i < 6; i++) {
    const arch = new THREE.Group();
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.4, 0.42), pillarMat);
    lp.position.set(-5.1, 2.2, 0);
    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.4, 0.42), pillarMat);
    rp.position.set(5.1, 2.2, 0);
    const top = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.32, 0.46), neonMat);
    top.position.set(0, 4.5, 0);
    arch.add(lp, rp, top);
    arch.position.z = -18 - i * 22;
    scene.add(arch);
    arches.push(arch);
  }

  // Light Orbs pool
  const orbs: THREE.Mesh[] = [];
  const orbGeo = new THREE.OctahedronGeometry(0.46, 0);
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.4,
  });
  const lanes = [-2.8, 0, 2.8];
  for (let i = 0; i < 14; i++) {
    const orb = new THREE.Mesh(orbGeo, orbMat);
    // Mix ground orbs and elevated jump-arc orbs
    const elevated = i % 5 === 2 ? 1.85 : 0.9;
    orb.position.set(lanes[i % 3], elevated, -16 - i * 7.5);
    orb.castShadow = true;
    scene.add(orb);
    orbs.push(orb);
  }

  // Trap obstacles pool
  const traps: THREE.Group[] = [];
  const trapBodyMat = new THREE.MeshStandardMaterial({ color: 0x31102f, roughness: 0.35, metalness: 0.65 });
  const trapEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
  });
  for (let i = 0; i < 6; i++) {
    const trap = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.85), trapBodyMat);
    base.position.y = 0.48;
    base.castShadow = true;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 0.9), trapEdgeMat);
    strip.position.y = 0.98;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 6), trapEdgeMat);
    spike.position.y = 1.32;
    trap.add(base, strip, spike);
    trap.position.set(lanes[(i + 1) % 3], 0, -28 - i * 16);
    scene.add(trap);
    traps.push(trap);
  }

  // 3 Campaign Checkpoint Gates + 1 Grand Sanctuary Finish Gate positioned relative to initialDistance
  const gates: AdventureGateObject[] = [];
  const makeGate = (
    kind: 'checkpoint' | 'finish',
    triggerDistance: number,
    index: number
  ): AdventureGateObject => {
    const group = new THREE.Group();
    const isFinish = kind === 'finish';
    const colHex = isFinish ? 0x10b981 : 0x38bdf8;
    const frameMat = new THREE.MeshStandardMaterial({
      color: isFinish ? 0xf8fafc : 0x0f2e6e,
      roughness: 0.25,
      metalness: 0.75,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: colHex,
      emissive: colHex,
      emissiveIntensity: 1.1,
    });

    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, isFinish ? 5.6 : 4.2, 12), frameMat);
      col.position.set(s * 4.5, isFinish ? 2.8 : 2.1, 0);
      group.add(col);
    }

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, isFinish ? 0.3 : 0.22, 10, 32, Math.PI),
      glowMat
    );
    ring.position.set(0, isFinish ? 5.4 : 4.0, 0);
    group.add(ring);

    const core = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, isFinish ? 5.2 : 3.8),
      new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: isFinish ? 0.26 : 0.16,
        side: THREE.DoubleSide,
      })
    );
    core.position.set(0, isFinish ? 2.6 : 1.9, 0);
    group.add(core);

    const zPos = -(triggerDistance - initialDistance);
    group.position.set(0, 0, zPos);
    const alreadyPassed = initialDistance >= triggerDistance;
    if (alreadyPassed) {
      group.visible = false;
    }
    scene.add(group);
    return {
      group,
      ring,
      core,
      kind,
      triggerDistance,
      index,
      triggered: alreadyPassed,
    };
  };

  ADVENTURE_CHECKPOINT_DISTANCES.forEach((dist, i) => {
    gates.push(makeGate('checkpoint', dist, i + 1));
  });
  gates.push(makeGate('finish', ADVENTURE_FINISH_DISTANCE, 4));

  return { orbs, traps, arches, gates, trackTex };
}

export function buildOpenWorldScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  alreadyCollectedIds: string[] = [],
  activeCharacterId: CharacterId = 'rayan',
  graphics: GraphicsQuality = 'medium'
): OpenWorldObjects {
  const groundTex = createGeometricTileTexture(renderer, '#0A2838', '#10B981', '#38BDF8', 24, 24);
  const terrain = new THREE.Mesh(
    new THREE.CircleGeometry(105, 64),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.84, metalness: 0.06 })
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.03;
  terrain.receiveShadow = true;
  scene.add(terrain);

  const water = new THREE.Mesh(
    new THREE.RingGeometry(82, 160, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.16,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.08;
  scene.add(water);

  addHorizonPerimeter(scene, 0x0c3454);

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(13.5, 13.8, 0.12, 32),
    new THREE.MeshStandardMaterial({ color: 0x13385c, roughness: 0.48, metalness: 0.18 })
  );
  plaza.position.set(0, 0.02, -8);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const mosque = buildCompositeMosqueSanctuary();
  mosque.position.set(0, 0, -24);
  scene.add(mosque);

  const treeCoords = [
    [-16, -16],
    [16, -16],
    [-25, -4],
    [25, -2],
    [-22, 16],
    [22, 18],
    [-10, 22],
    [11, 24],
    [-32, -18],
    [32, -20],
    [-34, 8],
    [34, 10],
  ];
  treeCoords.forEach(([x, z], idx) => {
    const t = buildCompositeTree();
    const s = 0.88 + (idx % 4) * 0.12;
    t.scale.setScalar(s);
    t.position.set(x, 0, z);
    t.rotation.y = idx * 0.8;
    scene.add(t);
  });

  const npcGroups: OpenWorldObjects['npcGroups'] = [];
  for (const npc of OASIS_NPCS) {
    const g = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: npc.color, roughness: 0.48, metalness: 0.15 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.35, 14), robeMat);
    body.position.y = 0.7;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), skinMat);
    head.position.y = 1.62;
    const turban = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 8, 16), trimMat);
    turban.rotation.x = Math.PI / 2;
    turban.position.y = 1.76;

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.0,
      })
    );
    marker.position.y = 2.35;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.28, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;

    g.add(body, head, turban, marker, ring);
    g.position.set(npc.x, 0, npc.z);
    scene.add(g);
    npcGroups.push({ id: npc.id, nameBn: npc.nameBn, nameEn: npc.nameEn, group: g, ring });
  }

  const relics: OpenWorldObjects['relics'] = [];
  const relicSpots = [
    [-12, -2],
    [13, -3],
    [-26, 2],
    [24, -12],
    [0, 18],
    [-14, 24],
  ];
  const relicMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.1,
    roughness: 0.15,
    metalness: 0.65,
  });
  relicSpots.forEach(([x, z], idx) => {
    const relicId = `relic_${idx}`;
    const rg = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), relicMat);
    core.position.y = 1.15;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.03, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
    );
    halo.position.y = 1.15;
    rg.add(core, halo);
    rg.position.set(x, 0, z);
    rg.visible = !alreadyCollectedIds.includes(relicId);
    scene.add(rg);
    relics.push({ id: relicId, group: rg });
  });

  // Spawn the 4 fellow Main Characters (Rayan, Aira, Zayn, Mira, Sami) as animated 3D allies in Noor Valley
  const allyGroups: OpenWorldObjects['allyGroups'] = [];
  for (const allyChar of QS_CHARACTERS) {
    if (allyChar.id === activeCharacterId) continue;
    const story = CHARACTER_STORIES[allyChar.id];
    const allyOutfit = QS_OUTFITS.find((o) => o.id === allyChar.defaultOutfit) ?? QS_OUTFITS[0];
    const allyRig = buildCharacterRig(
      allyChar,
      allyOutfit,
      allyChar.defaultAccessory,
      getDefaultCustomizationForCharacter(allyChar.id),
      graphics
    );
    allyRig.root.position.set(story.oasisSpot.x, 0, story.oasisSpot.z);
    allyRig.root.rotation.y = Math.atan2(-story.oasisSpot.x, 4 - story.oasisSpot.z);

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: allyOutfit.accent,
        emissive: allyOutfit.accent,
        emissiveIntensity: 1.0,
      })
    );
    marker.position.y = 2.35;
    allyRig.root.add(marker);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.32, 28),
      new THREE.MeshBasicMaterial({
        color: allyOutfit.accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.045;
    allyRig.root.add(ring);

    scene.add(allyRig.root);
    allyGroups.push({ id: allyChar.id, rig: allyRig, ring });
  }

  return { relics, npcGroups, allyGroups };
}

export function buildRacingScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): RacingWorldObjects {
  const trackRadius = 42;
  const trackHalfWidth = 5.4;

  const canyonTex = createGeometricTileTexture(renderer, '#071B33', '#0284C7', '#6D28D9', 26, 26);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(130, 64),
    new THREE.MeshStandardMaterial({ map: canyonTex, roughness: 0.88, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  scene.add(floor);

  addHorizonPerimeter(scene, 0x132c54);

  const lake = new THREE.Mesh(
    new THREE.CircleGeometry(trackRadius - trackHalfWidth - 4, 48),
    new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.14, metalness: 0.5 })
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.y = 0.01;
  scene.add(lake);

  const trackRing = new THREE.Mesh(
    new THREE.RingGeometry(trackRadius - trackHalfWidth, trackRadius + trackHalfWidth, 84),
    new THREE.MeshStandardMaterial({
      color: 0x0f2544,
      roughness: 0.36,
      metalness: 0.32,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  trackRing.rotation.x = -Math.PI / 2;
  trackRing.position.y = 0.03;
  trackRing.receiveShadow = true;
  scene.add(trackRing);

  const innerRail = new THREE.Mesh(
    new THREE.TorusGeometry(trackRadius - trackHalfWidth, 0.2, 8, 84),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
  );
  innerRail.rotation.x = Math.PI / 2;
  innerRail.position.y = 0.2;

  const outerRail = new THREE.Mesh(
    new THREE.TorusGeometry(trackRadius + trackHalfWidth, 0.2, 8, 84),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.9 })
  );
  outerRail.rotation.x = Math.PI / 2;
  outerRail.position.y = 0.2;
  scene.add(innerRail, outerRail);

  const checkpoints: RacingWorldObjects['checkpoints'] = [];
  const boostPads: RacingWorldObjects['boostPads'] = [];

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x = Math.cos(angle) * trackRadius;
    const z = Math.sin(angle) * trackRadius;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.22, 10, 30, Math.PI),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? 0x34d399 : 0x38bdf8,
        emissive: i === 0 ? 0x10b981 : 0x06b6d4,
        emissiveIntensity: 0.9,
      })
    );
    ring.position.set(x, 0.05, z);
    ring.rotation.y = -angle;
    scene.add(ring);
    checkpoints.push({ x, z, angle, ring });

    if (i % 2 === 1) {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.08, 4.4),
        new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x06b6d4,
          emissiveIntensity: 1.2,
        })
      );
      pad.position.set(x, 0.06, z);
      pad.rotation.y = -angle;
      scene.add(pad);
      boostPads.push({ x, z, mesh: pad });
    }
  }

  // 3 AI Hover-Glider Rivals
  const rivalConfigs = [
    { hull: 0x059669, glow: 0x34d399, offset: -2.4, angle: 0.08, speed: 0.59 },
    { hull: 0x6d28d9, glow: 0xa78bfa, offset: 2.3, angle: 0.04, speed: 0.65 },
    { hull: 0x0284c7, glow: 0x67e8f9, offset: -0.9, angle: 0.14, speed: 0.54 },
  ];
  const baseOutfit = QS_OUTFITS[4];
  const rivals: RacingRival[] = rivalConfigs.map((cfg) => {
    const mesh = buildHoverGlider(baseOutfit, cfg.hull, cfg.glow);
    mesh.scale.setScalar(0.92);
    const r = trackRadius + cfg.offset;
    mesh.position.set(Math.cos(cfg.angle) * r, 0.28, Math.sin(cfg.angle) * r);
    mesh.rotation.y = -cfg.angle;
    scene.add(mesh);
    return {
      mesh,
      angle: cfg.angle,
      radiusOffset: cfg.offset,
      baseAngularSpeed: cfg.speed,
      lap: 1,
    };
  });

  return { boostPads, checkpoints, rivals, trackRadius, trackHalfWidth };
}

export function buildPuzzleScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): PuzzleWorldObjects {
  const tileTex = createGeometricTileTexture(renderer, '#0F1B3A', '#8B5CF6', '#38BDF8', 16, 16);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(65, 48),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.55, metalness: 0.2 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  addHorizonPerimeter(scene, 0x1d1646);

  const colors = [0x1d4ed8, 0x059669, 0x06b6d4, 0x7c3aed];
  const coords = [
    [-4.8, -2.5],
    [4.8, -2.5],
    [-4.8, 3.8],
    [4.8, 3.8],
  ];

  // Sacred geometry floor pattern lines linking each pillar to center
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
  const centerNode = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.45, 24), lineMat);
  centerNode.rotation.x = -Math.PI / 2;
  centerNode.position.set(0, 0.03, 0.65);
  scene.add(centerNode);

  const pillars: PuzzleWorldObjects['pillars'] = [];
  coords.forEach(([x, z], index) => {
    const col = colors[index];
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.35, 1.3, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 })
    );
    pedestal.position.set(x, 0.65, z);
    pedestal.castShadow = true;
    pedestal.userData.pillarIndex = index;

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.16,
        metalness: 0.5,
      })
    );
    crystal.position.set(x, 2.35, z);
    crystal.castShadow = true;
    crystal.userData.pillarIndex = index;

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.05, 8, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(x, 0.08, z);

    scene.add(pedestal, crystal, halo);
    pillars.push({ index, pedestal, crystal, halo });
  });

  const gateFrame = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.34, 12, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 })
  );
  gateFrame.position.set(0, 0.2, -9);
  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 32, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    })
  );
  portalCore.position.set(0, 0.2, -9);
  scene.add(gateFrame, portalCore);

  return { pillars, portalCore };
}

export function buildCreativePropMesh(kind: CreativePropKind, colorHex: string): THREE.Group {
  const group = new THREE.Group();
  const accentColor = new THREE.Color(colorHex);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.45, metalness: 0.14 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.28,
    metalness: 0.45,
    emissive: accentColor,
    emissiveIntensity: 0.18,
  });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });

  if (kind === 'arch') {
    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.1, 12), stoneMat);
      col.position.set(s * 1.45, 1.55, 0);
      col.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.65), accentMat);
      cap.position.set(s * 1.45, 3.15, 0);
      group.add(col, cap);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.22, 10, 24, Math.PI), accentMat);
    arch.position.set(0, 3.15, 0);
    arch.castShadow = true;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), metalMat);
    crown.position.set(0, 4.95, 0);
    group.add(arch, crown);
  } else if (kind === 'pavilion') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.3, 8), stoneMat);
    base.position.y = 0.15;
    base.receiveShadow = true;
    group.add(base);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.6, 10), metalMat);
      pillar.position.set(Math.cos(ang) * 1.7, 1.6, Math.sin(ang) * 1.7);
      pillar.castShadow = true;
      group.add(pillar);
    }
    const roof = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      accentMat
    );
    roof.position.y = 2.85;
    roof.castShadow = true;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 10), metalMat);
    finial.position.y = 5.2;
    group.add(roof, finial);
  } else if (kind === 'lantern') {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 2.6, 10), metalMat);
    post.position.y = 1.3;
    post.castShadow = true;
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.55, 6), accentMat);
    cage.position.y = 2.75;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
    );
    core.position.y = 2.75;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.35, 6), metalMat);
    hat.position.y = 3.2;
    group.add(post, cage, core, hat);
  } else if (kind === 'fountain') {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.55, 24), stoneMat);
    basin.position.y = 0.28;
    basin.receiveShadow = true;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 1.85, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.12, metalness: 0.5 })
    );
    water.position.y = 0.54;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 1.5, 12), accentMat);
    spire.position.y = 1.1;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), metalMat);
    orb.position.y = 2.15;
    group.add(basin, water, spire, orb);
  } else if (kind === 'courtyard') {
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.18, 8), stoneMat);
    slab.position.y = 0.09;
    slab.receiveShadow = true;
    const inlay = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.21, 8), accentMat);
    inlay.position.y = 0.11;
    const star = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.23, 2.6), metalMat);
    star.position.y = 0.12;
    star.rotation.y = Math.PI / 4;
    group.add(slab, inlay, star);
  } else {
    const t = buildCompositeTree();
    const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), accentMat);
    blossom.position.set(-0.35, 3.0, -0.2);
    t.add(blossom);
    return t;
  }

  return group;
}

export function syncCreativePropsGroup(
  placedRoot: THREE.Group,
  items: CreativeProp[]
): void {
  while (placedRoot.children.length > 0) {
    const child = placedRoot.children[0];
    placedRoot.remove(child);
    child.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
        else m.material.dispose();
      }
    });
  }

  for (const item of items) {
    const mesh = buildCreativePropMesh(item.kind, item.colorHex);
    mesh.position.set(item.x, 0, item.z);
    mesh.rotation.y = item.rotationY;
    mesh.scale.setScalar(item.scale ?? 1);
    placedRoot.add(mesh);
  }
}

export function buildCreativeScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  initialItems: CreativeProp[]
): CreativeWorldObjects {
  const tileTex = createGeometricTileTexture(renderer, '#0A253B', '#10B981', '#38BDF8', 24, 24);
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(90, 56),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72, metalness: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  addHorizonPerimeter(scene, 0x0b2d4a);

  const cursorGroup = new THREE.Group();
  const cursorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.38, 32),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  cursorRing.rotation.x = -Math.PI / 2;
  cursorRing.position.y = 0.05;

  const cursorArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.72, 6),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  cursorArrow.rotation.x = Math.PI / 2;
  cursorArrow.position.set(0, 0.25, 1.6);

  cursorGroup.add(cursorRing, cursorArrow);
  scene.add(cursorGroup);

  const placedRoot = new THREE.Group();
  scene.add(placedRoot);
  syncCreativePropsGroup(placedRoot, initialItems);

  return { cursorGroup, cursorRing, cursorArrow, placedRoot };
}

export function buildEducationScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): EducationWorldObjects {
  const floorTex = createGeometricTileTexture(renderer, '#061329', '#38BDF8', '#8B5CF6', 16, 16);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(52, 48),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.35,
      metalness: 0.45,
      transparent: true,
      opacity: 0.85,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.2;
  scene.add(floor);

  // Starfield dome (InstancedMesh > 160 stars)
  const starGeo = new THREE.OctahedronGeometry(0.14, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const starCount = 180;
  const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    const r = 54 + (i % 5) * 4;
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      Math.abs(r * Math.cos(phi)) - 2,
      r * Math.sin(phi) * Math.sin(theta)
    );
    dummy.scale.setScalar(0.6 + (i % 4) * 0.35);
    dummy.updateMatrix();
    stars.setMatrixAt(i, dummy.matrix);
  }
  stars.computeBoundingSphere();
  scene.add(stars);

  const bodies: EducationWorldObjects['bodies'] = [];

  for (const node of COSMOS_NODES) {
    if (node.orbitRadius > 0) {
      const orbitPath = new THREE.Mesh(
        new THREE.TorusGeometry(node.orbitRadius, 0.04, 6, 80),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25 })
      );
      orbitPath.rotation.x = Math.PI / 2;
      orbitPath.position.y = 1.6;
      scene.add(orbitPath);
    }

    const group = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(node.radius, 28, 22),
      new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.emissive,
        emissiveIntensity: node.id === 'sun' ? 1.25 : 0.38,
        roughness: 0.32,
        metalness: 0.22,
      })
    );
    sphere.userData.cosmosId = node.id;
    group.add(sphere);

    if (node.hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(node.radius * 1.35, node.radius * 2.1, 40),
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          roughness: 0.4,
          metalness: 0.5,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      ring.rotation.x = Math.PI * 0.38;
      ring.userData.cosmosId = node.id;
      group.add(ring);
    }

    if (node.isConstellation) {
      // 3D Orion Belt + Sirius Constellation cluster
      const starOffsets = [
        new THREE.Vector3(-1.4, 0.7, -0.5),
        new THREE.Vector3(-0.7, 0.9, -0.2),
        new THREE.Vector3(0.0, 1.1, 0.1),
        new THREE.Vector3(-1.8, 2.0, -0.8),
        new THREE.Vector3(0.6, 2.2, 0.2),
        new THREE.Vector3(0, 0, 0),
      ];
      const miniStarMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      for (const offset of starOffsets.slice(0, 5)) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), miniStarMat);
        s.position.copy(offset);
        s.userData.cosmosId = node.id;
        group.add(s);
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        starOffsets[3],
        starOffsets[0],
        starOffsets[1],
        starOffsets[2],
        starOffsets[4],
        starOffsets[2],
        starOffsets[5],
      ]);
      const constellationLines = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.75 })
      );
      group.add(constellationLines);
    }

    group.position.set(node.orbitRadius, 1.6, 0);
    scene.add(group);
    bodies.push({
      id: node.id,
      mesh: group,
      orbitRadius: node.orbitRadius,
      orbitSpeed: node.orbitSpeed,
    });
  }

  return { bodies };
}

export function buildMultiplayerPlazaScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  activeCharacterId: CharacterId = 'rayan',
  graphics: GraphicsQuality = 'medium'
): MultiplayerWorldObjects {
  const tileTex = createGeometricTileTexture(renderer, '#0D1E42', '#38BDF8', '#A78BFA', 18, 18);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(55, 48),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.5, metalness: 0.28 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  addHorizonPerimeter(scene, 0x161f4a);

  const beacons: THREE.Mesh[] = [];
  const beaconCols = [0x1d4ed8, 0x059669, 0x06b6d4, 0x7c3aed];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * 9.5;
    const z = Math.sin(a) * 9.5;

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.8, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.85 })
    );
    pad.position.set(x, 0.12, z);
    scene.add(pad);

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.6, 0),
      new THREE.MeshStandardMaterial({
        color: beaconCols[i],
        emissive: beaconCols[i],
        emissiveIntensity: 0.85,
      })
    );
    crystal.position.set(x, 2.2, z);
    scene.add(crystal);
    beacons.push(crystal);
  }

  // Local Co-Op Companion Avatar standing on side pad (selects a cast partner distinct from active hero)
  const partnerChar =
    QS_CHARACTERS.find((c) => c.id !== activeCharacterId) ?? QS_CHARACTERS[1];
  const partnerOutfit =
    QS_OUTFITS.find((o) => o.id === partnerChar.defaultOutfit) ?? QS_OUTFITS[1];
  const companionRig = buildCharacterRig(
    partnerChar,
    partnerOutfit,
    partnerChar.defaultAccessory,
    getDefaultCustomizationForCharacter(partnerChar.id),
    graphics
  );
  companionRig.root.position.set(2.4, 0, 2);
  companionRig.root.rotation.y = -0.35;
  companionRig.root.visible = false;
  scene.add(companionRig.root);

  return { beacons, companionRig };
}
