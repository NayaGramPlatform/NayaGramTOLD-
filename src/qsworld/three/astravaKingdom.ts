import * as THREE from 'three';
import { CHARACTER_STORIES } from '../data/characterUniverse';
import { OASIS_NPCS } from '../data/worldContent';
import { getDefaultCustomizationForCharacter, QS_CHARACTERS, QS_OUTFITS } from '../storage/gameSave';
import { CharacterId, GraphicsQuality } from '../types';
import { buildCharacterRig, CharacterRig } from './characterBuilder';

// ============================================================================
// PURE DETERMINISTIC 3D TERRAIN, PLATFORMS & COLLISION ENGINE
// (Shared between 3D Scene Builder, Gameplay Loop & Automated Unit Tests)
// ============================================================================

export interface CylinderCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
  maxY?: number;
}

export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY?: number;
}

export interface WalkableDeck {
  id: string;
  kind: 'bridge' | 'island' | 'ramp';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  rampAxis?: 'z' | 'x';
  rampMinEnd?: number;
  rampMaxEnd?: number;
  rampStartY?: number;
  radius?: number; // For circular sky islands
  cx?: number;
  cz?: number;
}

export interface WindLiftPad {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  boostVelY: number;
}

export function riverCenterZ(x: number): number {
  return -2.5 + Math.sin(x * 0.085) * 4.5;
}

/**
 * Continuous sculpted heightmap for ASTRAVA: THE LOST KINGDOM ([-72, 72]^2).
 */
export function getKingdomTerrainHeight(x: number, z: number): number {
  // 1. Base rolling organic landscape
  let h =
    Math.sin(x * 0.06) * Math.cos(z * 0.055) * 1.4 +
    Math.sin(x * 0.13 + 0.8) * Math.sin(z * 0.11) * 0.45;

  // 2. Flatten central Citadel Courtyard plateau (x in -15..15, z in 11..34)
  const courtyardDist = Math.hypot(x * 0.72, (z - 22) * 0.85);
  const courtyardBlend = Math.max(0, 1 - Math.max(0, courtyardDist - 8) / 10);
  h = h * (1 - courtyardBlend) + 0.4 * courtyardBlend;

  // 3. Carve winding Emerald Riverbed
  const rz = riverCenterZ(x);
  const distToRiver = Math.abs(z - rz);
  if (distToRiver < 5.6) {
    const t = 1 - distToRiver / 5.6;
    const smoothT = t * t * (3 - 2 * t);
    h -= smoothT * 2.1;
  }

  // 4. Northern Waterfall Cliff & Sanctuary Mountain Rim
  if (z < -26) {
    const northFactor = Math.min(1, (-26 - z) / 22);
    // Leave waterfall basin flat around (0, -28)
    const basinDist = Math.hypot(x, z + 24);
    const basinMask = Math.min(1, Math.max(0, (basinDist - 6) / 6));
    h += northFactor * northFactor * 11.5 * basinMask;
  }

  // 5. Eastern Stepped Climb & Waterfall Terrace
  if (x > 16 && z < 12 && z > -28) {
    const eastRamp = Math.max(0, Math.min(1, (x - 16) / 18));
    h += eastRamp * 2.4;
  }

  // 6. Western Hidden Ruins Cove
  const westDist = Math.hypot(x + 28, z + 20);
  if (westDist < 12) {
    const wt = Math.max(0, 1 - westDist / 12);
    h = h * (1 - wt * 0.75) + 0.65 * (wt * 0.75);
  }

  // 7. Outer Valley Mountain Perimeter Ring
  const edgeDist = Math.hypot(x, z);
  if (edgeDist > 54) {
    const ring = (edgeDist - 54) / 18;
    h += ring * ring * 13.0;
  }

  return Number(h.toFixed(4));
}

export const KINGDOM_WALKABLE_DECKS: WalkableDeck[] = [
  // Central Citadel Bridge spanning the river (x: -3.2..3.2, z: -9.5..5.5)
  {
    id: 'bridge_citadel_main',
    kind: 'bridge',
    minX: -3.3,
    maxX: 3.3,
    minZ: -9.6,
    maxZ: 5.6,
    topY: 1.05,
    rampAxis: 'z',
    rampMinEnd: -9.6,
    rampMaxEnd: 5.6,
    rampStartY: 0.2,
  },
  // Western Grove Stone Bridge spanning the river (x: -24.5..-18.5)
  {
    id: 'bridge_western_grove',
    kind: 'bridge',
    minX: -24.5,
    maxX: -18.5,
    minZ: -9.2,
    maxZ: 5.2,
    topY: 0.95,
    rampAxis: 'z',
    rampMinEnd: -9.2,
    rampMaxEnd: 5.2,
    rampStartY: 0.2,
  },
  // Ascending Northern Sky-Terrace Steps (walkable alternative path up to Sky Island C)
  {
    id: 'sky_ramp_west_climb',
    kind: 'ramp',
    minX: -16,
    maxX: -6,
    minZ: -33,
    maxZ: -20,
    topY: 8.6,
    rampAxis: 'z',
    rampMinEnd: -33,
    rampMaxEnd: -20,
    rampStartY: 1.1,
  },
  // Floating Crystal Sky Island A (Arrival Deck above Wind-Lift 1)
  {
    id: 'sky_island_alpha',
    kind: 'island',
    minX: 19.5,
    maxX: 32.5,
    minZ: -22.5,
    maxZ: -9.5,
    cx: 26,
    cz: -16,
    radius: 6.4,
    topY: 6.2,
  },
  // Sky Light Bridge linking Island A -> Island B
  {
    id: 'sky_bridge_a_to_b',
    kind: 'bridge',
    minX: 14,
    maxX: 25,
    minZ: -25.5,
    maxZ: -17.5,
    topY: 6.8,
  },
  // Floating Crystal Sky Island B (Mid Relay)
  {
    id: 'sky_island_beta',
    kind: 'island',
    minX: 8.2,
    maxX: 19.8,
    minZ: -31.8,
    maxZ: -20.2,
    cx: 14,
    cz: -26,
    radius: 5.7,
    topY: 7.4,
  },
  // Sky Light Bridge linking Island B -> Crown Citadel Island C
  {
    id: 'sky_bridge_b_to_c',
    kind: 'bridge',
    minX: 1,
    maxX: 12,
    minZ: -35.5,
    maxZ: -27.5,
    topY: 8.1,
  },
  // Floating Crown Sky Island C (Sanctuary Gate & Shrine 3)
  {
    id: 'sky_island_crown',
    kind: 'island',
    minX: -7.5,
    maxX: 7.5,
    minZ: -41.5,
    maxZ: -26.5,
    cx: 0,
    cz: -34,
    radius: 7.3,
    topY: 8.6,
  },
];

export const KINGDOM_WIND_LIFTS: WindLiftPad[] = [
  { id: 'lift_east_ascent', x: 26, y: getKingdomTerrainHeight(26, -6), z: -6, radius: 2.3, boostVelY: 16.5 },
  { id: 'lift_waterfall_ascent', x: 16, y: getKingdomTerrainHeight(16, -20), z: -20, radius: 2.2, boostVelY: 15.8 },
];

export function getDeckSurfaceY(deck: WalkableDeck, x: number, z: number): number | null {
  if (deck.radius && deck.cx !== undefined && deck.cz !== undefined) {
    if (Math.hypot(x - deck.cx, z - deck.cz) <= deck.radius) {
      return deck.topY;
    }
    return null;
  }
  if (x < deck.minX || x > deck.maxX || z < deck.minZ || z > deck.maxZ) {
    return null;
  }
  if (deck.kind === 'bridge' && deck.rampAxis === 'z' && deck.rampMinEnd !== undefined && deck.rampMaxEnd !== undefined) {
    const startY = deck.rampStartY ?? 0.2;
    const endDist = Math.min(Math.abs(z - deck.rampMinEnd), Math.abs(deck.rampMaxEnd - z));
    if (endDist < 2.8) {
      return startY + (deck.topY - startY) * (endDist / 2.8);
    }
  }
  if (deck.kind === 'ramp' && deck.rampAxis === 'z' && deck.rampMinEnd !== undefined && deck.rampMaxEnd !== undefined) {
    const startY = deck.rampStartY ?? 1.0;
    const span = deck.rampMaxEnd - deck.rampMinEnd;
    const progress = 1 - Math.max(0, Math.min(1, (z - deck.rampMinEnd) / Math.max(0.1, span)));
    return startY + (deck.topY - startY) * progress;
  }
  return deck.topY;
}

/**
 * Computes the highest valid ground/platform Y underneath the player at (x, z, currentY).
 */
export function getSupportGroundY(x: number, z: number, currentY: number): number {
  let bestY = getKingdomTerrainHeight(x, z);
  for (const deck of KINGDOM_WALKABLE_DECKS) {
    const surfaceY = getDeckSurfaceY(deck, x, z);
    if (surfaceY !== null && currentY >= surfaceY - 1.15 && surfaceY > bestY) {
      bestY = surfaceY;
    }
  }
  return bestY;
}

export interface KingdomObstacles {
  cylinders: CylinderCollider[];
  boxes: BoxCollider[];
}

export function getKingdomStaticColliders(): KingdomObstacles {
  const cylinders: CylinderCollider[] = [
    // Citadel Courtyard ruined columns
    { id: 'col_sw', x: -7.5, z: 16.5, radius: 0.72 },
    { id: 'col_se', x: 7.5, z: 16.5, radius: 0.72 },
    { id: 'col_nw', x: -7.5, z: 26.5, radius: 0.72 },
    { id: 'col_ne', x: 7.5, z: 26.5, radius: 0.72 },
    // Shrine pedestals
    { id: 'shrine_courtyard_ped', x: 0, z: 12.2, radius: 1.05 },
    { id: 'shrine_waterfall_ped', x: -24, z: -26, radius: 1.05 },
    { id: 'shrine_sky_ped', x: 0, z: -31.5, radius: 1.05, maxY: 11.2 },
  ];

  const boxes: BoxCollider[] = [
    // Courtyard low perimeter stone walls with wide openings
    { id: 'wall_c_west', minX: -12.8, maxX: -11.4, minZ: 13.5, maxZ: 27.5 },
    { id: 'wall_c_east', minX: 11.4, maxX: 12.8, minZ: 13.5, maxZ: 27.5 },
    // Western Ruin Arch pillars
    { id: 'arch_w_l', minX: -36.5, maxX: -35.2, minZ: -15.5, maxZ: -14.2 },
    { id: 'arch_w_r', minX: -31.8, maxX: -30.5, minZ: -15.5, maxZ: -14.2 },
  ];

  return { cylinders, boxes };
}

export interface MovementStepResult {
  x: number;
  y: number;
  z: number;
  velY: number;
  grounded: boolean;
  justLanded: boolean;
  hitWindLift: boolean;
  inWater: boolean;
}

/**
 * Deterministic 3D character controller physics & collision resolver.
 */
export function resolvePlayerMovement(
  state: { x: number; y: number; z: number; velY: number },
  moveDx: number,
  moveDz: number,
  dt: number,
  options: {
    jumpRequested?: boolean;
    obstacles: KingdomObstacles;
    playerRadius?: number;
    gravity?: number;
    jumpSpeed?: number;
    worldBounds?: number;
  }
): MovementStepResult {
  const playerRadius = options.playerRadius ?? 0.52;
  const gravity = options.gravity ?? 26;
  const jumpSpeed = options.jumpSpeed ?? 11.2;
  const bound = options.worldBounds ?? 56;

  let nx = THREE.MathUtils.clamp(state.x + moveDx, -bound, bound);
  let nz = THREE.MathUtils.clamp(state.z + moveDz, -bound, bound);
  let ny = state.y;
  let velY = state.velY;

  // 1. Cylinder collision push-out (pillars, trees, shrine bases)
  for (const col of options.obstacles.cylinders) {
    if (col.maxY !== undefined && ny > col.maxY) continue;
    const dx = nx - col.x;
    const dz = nz - col.z;
    const dist = Math.hypot(dx, dz);
    const minDist = col.radius + playerRadius;
    if (dist < minDist) {
      if (dist > 0.0001) {
        const push = (minDist - dist) / dist;
        nx += dx * push;
        nz += dz * push;
      } else {
        nx += minDist;
      }
    }
  }

  // 2. AABB box collision slide (walls, gate piers)
  for (const box of options.obstacles.boxes) {
    if (box.maxY !== undefined && ny > box.maxY) continue;
    const closestX = THREE.MathUtils.clamp(nx, box.minX, box.maxX);
    const closestZ = THREE.MathUtils.clamp(nz, box.minZ, box.maxZ);
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < playerRadius * playerRadius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = playerRadius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        nz += playerRadius;
      }
    }
  }

  // 3. Steep cliff protection: prevent walking straight up impossible vertical cliff walls (>1.65m step)
  const prevSupport = getSupportGroundY(state.x, state.z, ny);
  const nextSupport = getSupportGroundY(nx, nz, ny);
  if (nextSupport - prevSupport > 1.65 && ny < nextSupport - 0.8) {
    nx = state.x;
    nz = state.z;
  }

  // 4. Wind-lift updraft pads
  let hitWindLift = false;
  for (const pad of KINGDOM_WIND_LIFTS) {
    if (
      Math.hypot(nx - pad.x, nz - pad.z) <= pad.radius &&
      Math.abs(ny - pad.y) <= 2.4 &&
      velY < pad.boostVelY * 0.75
    ) {
      velY = pad.boostVelY;
      hitWindLift = true;
    }
  }

  // 5. Vertical gravity & support surface snap
  const supportY = getSupportGroundY(nx, nz, ny);
  const wasGrounded = ny <= supportY + 0.08 && velY <= 0.1;

  if (options.jumpRequested && wasGrounded && !hitWindLift) {
    velY = jumpSpeed;
  }

  const prevAirborne = !wasGrounded;
  ny += velY * dt;
  velY -= gravity * dt;

  let grounded = false;
  let justLanded = false;
  if (ny <= supportY) {
    if (prevAirborne && velY < -3.5) {
      justLanded = true;
    }
    ny = supportY;
    velY = 0;
    grounded = true;
  }

  const inWater = ny < -0.3 && Math.abs(nz - riverCenterZ(nx)) < 5.0;

  return {
    x: nx,
    y: ny,
    z: nz,
    velY,
    grounded,
    justLanded,
    hitWindLift,
    inWater,
  };
}

// ============================================================================
// LOST KINGDOM INTERACTIVE ENTITIES & 3D SCENE BUILDER
// ============================================================================

export interface KingdomShrine {
  id: string;
  nameBn: string;
  nameEn: string;
  x: number;
  y: number;
  z: number;
  activated: boolean;
  crystal: THREE.Mesh;
  beam: THREE.Mesh;
  ring: THREE.Mesh;
}

export interface KingdomRelic {
  id: string;
  nameBn: string;
  nameEn: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  group: THREE.Group;
}

export interface KingdomOrb {
  x: number;
  y: number;
  z: number;
  collected: boolean;
  mesh: THREE.Mesh;
}

export interface KingdomCheckpoint {
  index: number;
  nameBn: string;
  nameEn: string;
  x: number;
  y: number;
  z: number;
  reached: boolean;
  ring: THREE.Mesh;
  beacon: THREE.Mesh;
}

export interface LostKingdomSceneData {
  obstacles: KingdomObstacles;
  shrines: KingdomShrine[];
  relics: KingdomRelic[];
  orbs: KingdomOrb[];
  checkpoints: KingdomCheckpoint[];
  npcGroups: { id: string; nameBn: string; nameEn: string; x: number; y: number; z: number; group: THREE.Group; ring: THREE.Mesh }[];
  allyGroups: { id: CharacterId; x: number; y: number; z: number; rig: CharacterRig; ring: THREE.Mesh }[];
  sanctuaryGate: { x: number; y: number; z: number; portalMesh: THREE.Mesh; archRings: THREE.Mesh[] };
  riverMat: THREE.MeshPhysicalMaterial;
  waterfallMat: THREE.MeshStandardMaterial;
  sprayPoints: THREE.Points;
  windLiftRings: THREE.Mesh[];
  floatingIslands: THREE.Group[];
  disposableTextures: THREE.Texture[];
}

export function getKingdomZoneAt(x: number, y: number, z: number): { bn: string; en: string } {
  if (y > 5.0) {
    return { bn: 'ভাসমান ক্রিস্টাল আকাশ-দ্বীপ', en: 'Floating Crystal Islands' };
  }
  if (z < -18 && x < -10) {
    return { bn: 'জলপ্রপাত ধ্বংসাবশেষ', en: 'Waterfall Ruins' };
  }
  if (Math.abs(z - riverCenterZ(x)) < 7.5 && Math.abs(x) < 28) {
    return { bn: 'পান্না নদী ও প্রাচীন সেতু', en: 'Emerald River & Bridges' };
  }
  if (x < -14) {
    return { bn: 'সবুজ অরণ্য ও গোপন ট্রেইল', en: 'Sunlit Grove & Hidden Trail' };
  }
  if (x > 16) {
    return { bn: 'পূর্ব সোপান ও উইন্ড-লিফট', en: 'Eastern Terraces & Wind-Lifts' };
  }
  return { bn: 'আস্ত্রাভা দুর্গ-প্রাঙ্গণ', en: 'Astrava Citadel Courtyard' };
}

function createWaterWaveTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B5C78';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(103, 232, 249, 0.25)' : 'rgba(16, 185, 129, 0.16)';
      ctx.fillRect(0, y, 256, 5);
    }
    ctx.fillStyle = 'rgba(224, 247, 255, 0.22)';
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 47) % 240, (i * 31) % 245, 22, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  return tex;
}

function createSpraySpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(224, 251, 255, 0.95)');
    g.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAstravaLostKingdom(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  collectedRelicIds: string[],
  activatedShrineIds: string[],
  activeCharId: CharacterId,
  quality: GraphicsQuality
): LostKingdomSceneData {
  const disposableTextures: THREE.Texture[] = [];
  const segs = quality === 'low' ? 68 : quality === 'high' ? 128 : 96;
  const obstacles = getKingdomStaticColliders();

  // 1. Sculpted Heightmap Terrain Mesh with Biome Vertex Colors
  const terrainGeo = new THREE.PlaneGeometry(144, 144, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cSand = new THREE.Color(0x164e63);
  const cGrass = new THREE.Color(0x0b5e4c);
  const cStone = new THREE.Color(0x1b365d);
  const cCliff = new THREE.Color(0x1e293b);
  const tmpC = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getKingdomTerrainHeight(x, z);
    posAttr.setY(i, y);

    if (y < -0.4) {
      tmpC.copy(cSand);
    } else if (Math.hypot(x * 0.72, (z - 22) * 0.85) < 15) {
      tmpC.copy(cStone);
    } else if (y > 4.2) {
      tmpC.copy(cCliff).lerp(cStone, 0.28);
    } else {
      const grassMix = Math.min(1, Math.max(0, (y + 0.2) / 2.2));
      tmpC.copy(cGrass).lerp(new THREE.Color(0x0f766e), grassMix * 0.35);
    }
    colors[i * 3] = tmpC.r;
    colors[i * 3 + 1] = tmpC.g;
    colors[i * 3 + 2] = tmpC.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.06,
    })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // 2. Flowing Winding Emerald River + Multi-Tier Cascading Waterfall + Particle Spray
  const waterTex = createWaterWaveTexture();
  waterTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  disposableTextures.push(waterTex);

  const riverMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.22,
    map: waterTex,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.84,
    clearcoat: 0.8,
  });

  // Winding river ribbon mesh aligned to riverCenterZ(x)
  const riverGeo = new THREE.PlaneGeometry(132, 11.5, 48, 4);
  riverGeo.rotateX(-Math.PI / 2);
  const rPos = riverGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rPos.count; i++) {
    const rx = rPos.getX(i);
    const localZ = rPos.getZ(i);
    rPos.setZ(i, localZ + riverCenterZ(rx));
    rPos.setY(i, -0.35);
  }
  riverGeo.computeVertexNormals();
  const riverMesh = new THREE.Mesh(riverGeo, riverMat);
  scene.add(riverMesh);

  // Waterfall plunge pool + cascading sheet down northern cliff
  const pool = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24), riverMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, -0.25, -24);
  scene.add(pool);

  const wfTex = waterTex.clone();
  wfTex.repeat.set(2, 4);
  wfTex.needsUpdate = true;
  disposableTextures.push(wfTex);

  const waterfallMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 0.55,
    map: wfTex,
    transparent: true,
    opacity: 0.86,
    roughness: 0.2,
  });
  const wfCascade = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 14.5, 8, 12), waterfallMat);
  wfCascade.position.set(0, 5.8, -32.2);
  wfCascade.rotation.x = -0.32;
  scene.add(wfCascade);

  // Waterfall Mist Spray Particles (THREE.Points)
  const sprayTex = createSpraySpriteTexture();
  disposableTextures.push(sprayTex);
  const sprayCount = quality === 'low' ? 60 : 120;
  const sprayPos = new Float32Array(sprayCount * 3);
  for (let i = 0; i < sprayCount; i++) {
    sprayPos[i * 3] = (Math.random() - 0.5) * 8.2;
    sprayPos[i * 3 + 1] = Math.random() * 2.4;
    sprayPos[i * 3 + 2] = -27.5 + (Math.random() - 0.5) * 4.5;
  }
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const sprayPoints = new THREE.Points(
    sprayGeo,
    new THREE.PointsMaterial({
      map: sprayTex,
      size: 1.4,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(sprayPoints);

  // 3. Citadel Courtyard Paving, Stone Ruins, Arches & Braziers
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334e73, roughness: 0.72, metalness: 0.14 });
  const runeMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const purpleRuneMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  const courtyardRing = new THREE.Mesh(new THREE.RingGeometry(5.5, 6.2, 36), runeMat);
  courtyardRing.rotation.x = -Math.PI / 2;
  courtyardRing.position.set(0, 0.43, 21.5);
  scene.add(courtyardRing);

  // Courtyard stone columns (exact match with KingdomStaticColliders!)
  const pillarCoords: [number, number][] = [
    [-7.5, 16.5],
    [7.5, 16.5],
    [-7.5, 26.5],
    [7.5, 26.5],
  ];
  for (const [px, pz] of pillarCoords) {
    const py = getKingdomTerrainHeight(px, pz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 5.2, 12), stoneMat);
    col.position.set(px, py + 2.6, pz);
    col.castShadow = true;
    col.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 1.45), stoneMat);
    cap.position.set(px, py + 5.25, pz);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 16), runeMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(px, py + 3.8, pz);
    scene.add(col, cap, band);
  }

  // Western & Eastern courtyard walls
  for (const box of obstacles.boxes) {
    const w = box.maxX - box.minX;
    const d = box.maxZ - box.minZ;
    const cx = (box.minX + box.maxX) * 0.5;
    const cz = (box.minZ + box.maxZ) * 0.5;
    const by = getKingdomTerrainHeight(cx, cz);
    const h = box.id.startsWith('arch') ? 4.4 : 2.1;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    wall.position.set(cx, by + h * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);
  }
  // Western Ruin Arch Lintel
  const westLintel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.85, 1.4), stoneMat);
  westLintel.position.set(-33.5, getKingdomTerrainHeight(-33.5, -14.8) + 4.6, -14.8);
  westLintel.castShadow = true;
  scene.add(westLintel);

  // 4. Walkable Stone Bridges, Sky-Bridges & Floating Crystal Islands
  const floatingIslands: THREE.Group[] = [];
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x3b5984, roughness: 0.58, metalness: 0.25 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.72,
    roughness: 0.16,
    metalness: 0.45,
  });

  for (const deck of KINGDOM_WALKABLE_DECKS) {
    if (deck.kind === 'island' && deck.cx !== undefined && deck.cz !== undefined && deck.radius) {
      const grp = new THREE.Group();
      const topDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(deck.radius, deck.radius * 0.82, 0.9, 18),
        stoneMat
      );
      topDisc.position.set(deck.cx, deck.topY - 0.45, deck.cz);
      topDisc.receiveShadow = true;
      topDisc.castShadow = true;

      const underside = new THREE.Mesh(
        new THREE.ConeGeometry(deck.radius * 0.78, deck.radius * 1.15, 10),
        cliffRockMaterial()
      );
      underside.rotation.x = Math.PI;
      underside.position.set(deck.cx, deck.topY - 0.9 - deck.radius * 0.56, deck.cz);

      const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), crystalMat);
      coreCrystal.position.set(deck.cx, deck.topY - deck.radius * 1.18, deck.cz);

      const edgeGlow = new THREE.Mesh(new THREE.TorusGeometry(deck.radius * 0.96, 0.08, 8, 32), runeMat);
      edgeGlow.rotation.x = Math.PI / 2;
      edgeGlow.position.set(deck.cx, deck.topY + 0.02, deck.cz);

      grp.add(topDisc, underside, coreCrystal, edgeGlow);
      scene.add(grp);
      floatingIslands.push(grp);
    } else if (deck.kind === 'bridge') {
      const bw = deck.maxX - deck.minX;
      const bd = deck.maxZ - deck.minZ;
      const bx = (deck.minX + deck.maxX) * 0.5;
      const bz = (deck.minZ + deck.maxZ) * 0.5;
      const isSky = deck.id.startsWith('sky_');
      const deckMesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw, 0.36, bd),
        isSky ? crystalMat : bridgeMat
      );
      deckMesh.position.set(bx, deck.topY - 0.18, bz);
      deckMesh.receiveShadow = true;
      deckMesh.castShadow = true;
      scene.add(deckMesh);

      if (!isSky && deck.rampAxis === 'z') {
        // Guard rails + ramp steps on river bridges
        for (const s of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, bd * 0.72), stoneMat);
          rail.position.set(bx + s * (bw * 0.46), deck.topY + 0.32, bz);
          scene.add(rail);
        }
      }
    } else if (deck.kind === 'ramp') {
      // Visual stone stair blocks along the north-west ascending sky-terrace
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const frac = (i + 0.5) / steps;
        const sz = (deck.rampMaxEnd ?? -20) - frac * ((deck.rampMaxEnd ?? -20) - (deck.rampMinEnd ?? -33));
        const sx = (deck.minX + deck.maxX) * 0.5;
        const sy = (deck.rampStartY ?? 1.1) + frac * (deck.topY - (deck.rampStartY ?? 1.1));
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.6, 1.5), stoneMat);
        stepMesh.position.set(sx, sy - 0.3, sz);
        stepMesh.receiveShadow = true;
        scene.add(stepMesh);
      }
    }
  }

  // 5. Wind-Lift Glowing Rings
  const windLiftRings: THREE.Mesh[] = [];
  for (const pad of KINGDOM_WIND_LIFTS) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(pad.radius, pad.radius * 1.1, 0.28, 24), stoneMat);
    base.position.set(pad.x, pad.y + 0.14, pad.z);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(pad.radius * 0.86, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(pad.x, pad.y + 0.42, pad.z);
    scene.add(base, ring);
    windLiftRings.push(ring);
  }

  // 6. Instanced Stylized Forest Grove (Seated accurately on Terrain Heightmap + avoiding River & Courtyard)
  const treeSpots: [number, number][] = [];
  for (let i = 0; i < 65; i++) {
    const angle = i * 2.39996;
    const rad = 16 + (i % 9) * 4.4;
    const tx = Math.cos(angle) * rad;
    const tz = Math.sin(angle) * rad;
    const ty = getKingdomTerrainHeight(tx, tz);
    if (
      ty > 0.15 &&
      Math.abs(tz - riverCenterZ(tx)) > 6.5 &&
      Math.hypot(tx, tz - 21) > 13.5 &&
      Math.hypot(tx, tz + 24) > 9.0
    ) {
      treeSpots.push([tx, tz]);
    }
  }

  if (treeSpots.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.5, 7);
    const leafGeo = new THREE.DodecahedronGeometry(1.35, 0);
    const trunkInst = new THREE.InstancedMesh(
      trunkGeo,
      new THREE.MeshStandardMaterial({ color: 0x3f2e26, roughness: 0.9 }),
      treeSpots.length
    );
    const leafInst = new THREE.InstancedMesh(
      leafGeo,
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.72 }),
      treeSpots.length
    );
    const dummy = new THREE.Object3D();
    const leafCol = new THREE.Color();

    treeSpots.forEach(([tx, tz], idx) => {
      const ty = getKingdomTerrainHeight(tx, tz);
      const scale = 0.85 + (idx % 4) * 0.22;
      dummy.position.set(tx, ty + 1.2 * scale, tz);
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.y = idx * 0.7;
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tx, ty + 2.85 * scale, tz);
      dummy.scale.set(scale * 1.05, scale * 1.15, scale * 1.05);
      dummy.updateMatrix();
      leafInst.setMatrixAt(idx, dummy.matrix);

      leafCol.setHex(idx % 3 === 0 ? 0x10b981 : idx % 3 === 1 ? 0x059669 : 0x0d9488);
      leafInst.setColorAt(idx, leafCol);

      obstacles.cylinders.push({ id: `tree_${idx}`, x: tx, z: tz, radius: 0.42 });
    });
    trunkInst.castShadow = quality !== 'low';
    leafInst.castShadow = quality !== 'low';
    scene.add(trunkInst, leafInst);
  }

  // 7. Three Ancient Astrava Shrines
  const shrineSpecs = [
    { id: 'shrine_courtyard', nameBn: 'দুর্গ-প্রাঙ্গণ শ্রাইন', nameEn: 'Citadel Courtyard Shrine', x: 0, z: 12.2 },
    { id: 'shrine_waterfall', nameBn: 'জলপ্রপাত ধ্বংসাবশেষ শ্রাইন', nameEn: 'Waterfall Ruins Shrine', x: -24, z: -26 },
    { id: 'shrine_sky', nameBn: 'আকাশ-দ্বীপ শীর্ষ শ্রাইন', nameEn: 'Sky Citadel Crown Shrine', x: 0, z: -31.5 },
  ];
  const shrines: KingdomShrine[] = shrineSpecs.map((s) => {
    const sy = s.id === 'shrine_sky' ? 8.6 : getKingdomTerrainHeight(s.x, s.z);
    const active = activatedShrineIds.includes(s.id);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.35, 12), stoneMat);
    ped.position.set(s.x, sy + 0.68, s.z);
    ped.castShadow = true;

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({
        color: active ? 0x10b981 : 0x38bdf8,
        emissive: active ? 0x10b981 : 0x6d28d9,
        emissiveIntensity: active ? 1.4 : 0.75,
      })
    );
    crystal.position.set(s.x, sy + 2.3, s.z);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.45, 22, 12),
      new THREE.MeshBasicMaterial({
        color: active ? 0x34d399 : 0x8b5cf6,
        transparent: true,
        opacity: active ? 0.34 : 0.08,
      })
    );
    beam.position.set(s.x, sy + 12.5, s.z);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.07, 8, 28), active ? runeMat : purpleRuneMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(s.x, sy + 0.09, s.z);

    scene.add(ped, crystal, beam, ring);
    return {
      ...s,
      y: sy,
      activated: active,
      crystal,
      beam,
      ring,
    };
  });

  // 8. Sanctuary Finish Gate on Crown Sky Island C (0, 8.6, -37.5)
  const gateY = 8.6;
  const gateZ = -37.5;
  const archRings: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 12), stoneMat);
    col.position.set(s * 2.8, gateY + 2.6, gateZ);
    scene.add(col);
  }
  const archTop = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.32, 10, 28, Math.PI), runeMat);
  archTop.position.set(0, gateY + 5.1, gateZ);
  scene.add(archTop);
  archRings.push(archTop);

  const portalMesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 24),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: shrines.every((s) => s.activated) ? 0.72 : 0.2,
      side: THREE.DoubleSide,
    })
  );
  portalMesh.position.set(0, gateY + 3.0, gateZ);
  scene.add(portalMesh);

  // 9. Eight Astral Relics across Forest, River, Hidden Ruins, Waterfall & Sky Islands
  const relicSpecs = [
    { id: 'relic_1', nameBn: 'দুর্গ সূর্য-রিলিক', nameEn: 'Citadel Dawn Relic', x: -6.5, z: 22, yOverride: null },
    { id: 'relic_2', nameBn: 'পাথরের সেতু-রিলিক', nameEn: 'River Bridge Relic', x: 0, z: -2.2, yOverride: 1.9 },
    { id: 'relic_3', nameBn: 'গোপন অরণ্য-রিলিক', nameEn: 'Western Grove Relic', x: -33.5, z: -14.8, yOverride: null },
    { id: 'relic_4', nameBn: 'অরণ্য সেতু-রিলিক', nameEn: 'Timber Bridge Relic', x: -21.5, z: -2.0, yOverride: 1.8 },
    { id: 'relic_5', nameBn: 'জলপ্রপাত মণি-রিলিক', nameEn: 'Waterfall Basin Relic', x: 4.5, z: -24.5, yOverride: null },
    { id: 'relic_6', nameBn: 'উইন্ড-সোপান রিলিক', nameEn: 'Eastern Terrace Relic', x: 24, z: 8, yOverride: null },
    { id: 'relic_7', nameBn: 'আকাশ-দ্বীপ আলফা রিলিক', nameEn: 'Sky Island Alpha Relic', x: 26, z: -16, yOverride: 7.2 },
    { id: 'relic_8', nameBn: 'আকাশ-দ্বীপ বিটা রিলিক', nameEn: 'Sky Island Beta Relic', x: 14, z: -26, yOverride: 8.4 },
  ];

  const relics: KingdomRelic[] = relicSpecs.map((r) => {
    const ry = r.yOverride ?? getKingdomTerrainHeight(r.x, r.z) + 1.05;
    const collected = collectedRelicIds.includes(r.id);
    const group = new THREE.Group();
    group.position.set(r.x, ry, r.z);
    group.visible = !collected;
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.54, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.2,
      })
    );
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 8, 20), purpleRuneMat);
    group.add(gem, ring);
    scene.add(group);
    return { ...r, y: ry, collected, group };
  });

  // 10. Twenty-Four Starlight Energy Orbs along natural paths
  const orbSpots: [number, number, number | null][] = [
    [0, 20, null],
    [0, 16, null],
    [0, 7, null],
    [0, 2, 1.8],
    [0, -6, 1.8],
    [-8, -11, null],
    [-16, -16, null],
    [-22, -21, null],
    [-21.5, 2, 1.7],
    [-28, 6, null],
    [-32, -4, null],
    [-26, 14, null],
    [10, 12, null],
    [18, 6, null],
    [22, -2, null],
    [26, -6, null],
    [24, -13, 7.1],
    [20, -21, 7.7],
    [14, -23, 8.3],
    [8, -31, 9.0],
    [2, -33, 9.5],
    [-11, -24, 3.8],
    [-11, -29, 6.6],
    [-4, -33, 9.5],
  ];
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.95,
  });
  const orbGeo = new THREE.OctahedronGeometry(0.36, 0);
  const orbs: KingdomOrb[] = orbSpots.map(([ox, oz, yOver]) => {
    const oy = yOver ?? getKingdomTerrainHeight(ox, oz) + 0.95;
    const mesh = new THREE.Mesh(orbGeo, orbMat);
    mesh.position.set(ox, oy, oz);
    scene.add(mesh);
    return { x: ox, y: oy, z: oz, collected: false, mesh };
  });

  // 11. Three Kingdom Checkpoints (Respawn & Auto-Save Beacons)
  const cpSpecs = [
    { index: 1, nameBn: 'দুর্গ গেট চেকপয়েন্ট', nameEn: 'Citadel Bridge Checkpoint', x: 0, z: 6.5, yOver: null },
    { index: 2, nameBn: 'জলপ্রপাত ধ্বংসাবশেষ চেকপয়েন্ট', nameEn: 'Waterfall Ruins Checkpoint', x: -16, z: -22, yOver: null },
    { index: 3, nameBn: 'আকাশ-দ্বীপ শীর্ষ চেকপয়েন্ট', nameEn: 'Sky Citadel Checkpoint', x: 4, z: -31, yOver: 8.6 },
  ];
  const checkpoints: KingdomCheckpoint[] = cpSpecs.map((cp) => {
    const cy = cp.yOver ?? getKingdomTerrainHeight(cp.x, cp.z);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cp.x, cy + 0.08, cp.z);
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 3.2, 8),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.45 })
    );
    beacon.position.set(cp.x, cy + 1.6, cp.z);
    scene.add(ring, beacon);
    return { ...cp, y: cy, reached: false, ring, beacon };
  });

  // 12. Four Wise Kingdom Elders Seated at Terrain Elevation
  const npcGroups = OASIS_NPCS.map((npc) => {
    const ny = getKingdomTerrainHeight(npc.x, npc.z);
    const group = new THREE.Group();
    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.46, 1.32, 12),
      new THREE.MeshStandardMaterial({ color: npc.color, roughness: 0.55 })
    );
    robe.position.y = 0.66;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xd9a07a, roughness: 0.6 })
    );
    head.position.y = 1.54;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.05, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08;
    group.add(robe, head, ring);
    group.position.set(npc.x, ny, npc.z);
    scene.add(group);
    return { id: npc.id, nameBn: npc.nameBn, nameEn: npc.nameEn, x: npc.x, y: ny, z: npc.z, group, ring };
  });

  // 13. Fellow Cast Companions (Rayan, Aira, Zayn, Mira, Nabil — skeletal 3D rigs!)
  const allyGroups: LostKingdomSceneData['allyGroups'] = [];
  QS_CHARACTERS.forEach((charProf) => {
    if (charProf.id === activeCharId) return;
    const story = CHARACTER_STORIES[charProf.id];
    const ax = story.oasisSpot.x;
    const az = story.oasisSpot.z;
    const ay = getKingdomTerrainHeight(ax, az);
    const outfit = QS_OUTFITS.find((o) => o.id === charProf.defaultOutfit) ?? QS_OUTFITS[0];
    const allyRig = buildCharacterRig(
      charProf,
      outfit,
      charProf.defaultAccessory,
      getDefaultCustomizationForCharacter(charProf.id),
      quality
    );
    allyRig.root.position.set(ax, ay, az);
    allyRig.root.rotation.y = Math.atan2(-ax, 18 - az);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({ color: outfit.accent, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ax, ay + 0.08, az);
    scene.add(allyRig.root, ring);
    allyGroups.push({ id: charProf.id, x: ax, y: ay, z: az, rig: allyRig, ring });
  });

  // 14. Outer Horizon Mountain Silhouettes
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x0b2545, roughness: 0.92 });
  const mtnInst = new THREE.InstancedMesh(new THREE.ConeGeometry(16, 28, 6), mountainMat, 22);
  const mDummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const d = 84 + (i % 3) * 10;
    mDummy.position.set(Math.cos(a) * d, 9, Math.sin(a) * d);
    mDummy.scale.set(1.1, 0.9 + (i % 3) * 0.25, 1.1);
    mDummy.rotation.y = a;
    mDummy.updateMatrix();
    mtnInst.setMatrixAt(i, mDummy.matrix);
  }
  scene.add(mtnInst);

  return {
    obstacles,
    shrines,
    relics,
    orbs,
    checkpoints,
    npcGroups,
    allyGroups,
    sanctuaryGate: { x: 0, y: gateY, z: gateZ, portalMesh, archRings },
    riverMat,
    waterfallMat,
    sprayPoints,
    windLiftRings,
    floatingIslands,
    disposableTextures,
  };
}

function cliffRockMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x1e3557, roughness: 0.88, metalness: 0.08 });
}
