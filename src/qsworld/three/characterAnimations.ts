import * as THREE from 'three';
import { CharacterAnimState, CharacterId } from '../types';

const _eul = new THREE.Euler();
const _quat = new THREE.Quaternion();

function qArr(x: number, y: number, z: number): [number, number, number, number] {
  _eul.set(x, y, z, 'XYZ');
  _quat.setFromEuler(_eul);
  return [_quat.x, _quat.y, _quat.z, _quat.w];
}

function makeQuatTrack(
  boneName: string,
  times: number[],
  eulers: [number, number, number][]
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  for (const [rx, ry, rz] of eulers) {
    const [qx, qy, qz, qw] = qArr(rx, ry, rz);
    values.push(qx, qy, qz, qw);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function makePosTrack(
  boneName: string,
  times: number[],
  positions: [number, number, number][]
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const [px, py, pz] of positions) {
    values.push(px, py, pz);
  }
  return new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values);
}

export function buildCharacterAnimationClips(
  characterId: CharacterId
): Record<CharacterAnimState, THREE.AnimationClip> {
  // Base bone rest positions match characterBuilder.ts:
  // hips.position = (0, 0.86, 0)
  // spine.position = (0, 0.1, 0), chest.position = (0, 0.19, 0), head.position = (0, 0.39, 0)

  const idle = new THREE.AnimationClip('idle', 2.4, [
    makePosTrack('hips', [0, 1.2, 2.4], [
      [0, 0.86, 0],
      [0, 0.875, 0],
      [0, 0.86, 0],
    ]),
    makeQuatTrack('spine', [0, 1.2, 2.4], [
      [0.01, -0.015, 0],
      [0.035, 0.015, 0],
      [0.01, -0.015, 0],
    ]),
    makeQuatTrack('head', [0, 1.2, 2.4], [
      [0.01, -0.04, 0],
      [-0.02, 0.04, 0.015],
      [0.01, -0.04, 0],
    ]),
    makeQuatTrack('leftArm', [0, 1.2, 2.4], [
      [0.04, 0, 0.09],
      [-0.03, 0, 0.11],
      [0.04, 0, 0.09],
    ]),
    makeQuatTrack('rightArm', [0, 1.2, 2.4], [
      [-0.03, 0, -0.09],
      [0.04, 0, -0.11],
      [-0.03, 0, -0.09],
    ]),
    makeQuatTrack('leftForeArm', [0, 1.2, 2.4], [
      [-0.14, 0, 0],
      [-0.18, 0, 0],
      [-0.14, 0, 0],
    ]),
    makeQuatTrack('rightForeArm', [0, 1.2, 2.4], [
      [-0.16, 0, 0],
      [-0.2, 0, 0],
      [-0.16, 0, 0],
    ]),
  ]);

  // Character-unique signature idle clip (distinct personality per hero!)
  let idleSignature: THREE.AnimationClip;
  if (characterId === 'rayan') {
    // Rayan: raises wrist compass & scans left-right horizon
    idleSignature = new THREE.AnimationClip('idle_signature', 3.0, [
      makePosTrack('hips', [0, 1.5, 3.0], [[0, 0.86, 0], [0, 0.87, 0], [0, 0.86, 0]]),
      makeQuatTrack('chest', [0, 0.9, 2.1, 3.0], [
        [0, 0, 0],
        [0.04, -0.14, 0],
        [0.04, 0.16, 0],
        [0, 0, 0],
      ]),
      makeQuatTrack('head', [0, 0.9, 2.1, 3.0], [
        [0, 0, 0],
        [-0.06, -0.35, 0],
        [-0.05, 0.35, 0],
        [0, 0, 0],
      ]),
      makeQuatTrack('leftArm', [0, 0.7, 2.3, 3.0], [
        [0, 0, 0.09],
        [-0.78, 0.25, 0.18],
        [-0.72, 0.22, 0.16],
        [0, 0, 0.09],
      ]),
      makeQuatTrack('leftForeArm', [0, 0.7, 2.3, 3.0], [
        [-0.14, 0, 0],
        [-1.05, 0, 0],
        [-1.0, 0, 0],
        [-0.14, 0, 0],
      ]),
    ]);
  } else if (characterId === 'aira') {
    // Aira: raises right hand prism gently & tilts head analytically
    idleSignature = new THREE.AnimationClip('idle_signature', 3.0, [
      makePosTrack('hips', [0, 1.5, 3.0], [[0, 0.86, 0], [0, 0.88, 0], [0, 0.86, 0]]),
      makeQuatTrack('head', [0, 0.8, 2.2, 3.0], [
        [0, 0, 0],
        [0.12, -0.18, 0.09],
        [0.08, -0.12, -0.06],
        [0, 0, 0],
      ]),
      makeQuatTrack('rightArm', [0, 0.8, 2.2, 3.0], [
        [0, 0, -0.09],
        [-0.92, -0.22, -0.14],
        [-0.86, -0.18, -0.12],
        [0, 0, -0.09],
      ]),
      makeQuatTrack('rightForeArm', [0, 0.8, 2.2, 3.0], [
        [-0.16, 0, 0],
        [-0.95, 0, 0],
        [-0.85, 0, 0],
        [-0.16, 0, 0],
      ]),
    ]);
  } else if (characterId === 'zayn') {
    // Zayn: calibrates wrist holo-scanner with both hands & quick alert head snap
    idleSignature = new THREE.AnimationClip('idle_signature', 2.8, [
      makeQuatTrack('spine', [0, 0.7, 2.0, 2.8], [
        [0, 0, 0],
        [0.09, 0.1, 0],
        [0.07, -0.08, 0],
        [0, 0, 0],
      ]),
      makeQuatTrack('leftArm', [0, 0.6, 2.1, 2.8], [
        [0, 0, 0.09],
        [-0.68, 0.35, 0.15],
        [-0.68, 0.35, 0.15],
        [0, 0, 0.09],
      ]),
      makeQuatTrack('rightArm', [0, 0.6, 1.4, 2.1, 2.8], [
        [0, 0, -0.09],
        [-0.75, -0.35, -0.15],
        [-0.9, -0.38, -0.12],
        [-0.72, -0.32, -0.15],
        [0, 0, -0.09],
      ]),
      makeQuatTrack('leftForeArm', [0, 0.6, 2.1, 2.8], [
        [-0.14, 0, 0],
        [-0.95, 0, 0],
        [-0.95, 0, 0],
        [-0.14, 0, 0],
      ]),
      makeQuatTrack('rightForeArm', [0, 0.6, 1.4, 2.1, 2.8], [
        [-0.16, 0, 0],
        [-1.05, 0, 0],
        [-1.25, 0, 0],
        [-1.02, 0, 0],
        [-0.16, 0, 0],
      ]),
    ]);
  } else if (characterId === 'mira') {
    // Mira: calm botanical observation, holds journal palm open & gazes upward
    idleSignature = new THREE.AnimationClip('idle_signature', 3.2, [
      makeQuatTrack('head', [0, 1.0, 2.2, 3.2], [
        [0, 0, 0],
        [-0.18, 0.24, 0.05],
        [0.14, -0.15, -0.04],
        [0, 0, 0],
      ]),
      makeQuatTrack('leftArm', [0, 0.9, 2.3, 3.2], [
        [0, 0, 0.09],
        [-0.58, 0.18, 0.12],
        [-0.56, 0.18, 0.12],
        [0, 0, 0.09],
      ]),
      makeQuatTrack('leftForeArm', [0, 0.9, 2.3, 3.2], [
        [-0.14, 0, 0],
        [-0.9, 0, 0],
        [-0.88, 0, 0],
        [-0.14, 0, 0],
      ]),
    ]);
  } else {
    // Nabil (Bangladeshi Creative Builder): architectural elevation sightline + slate sketch
    idleSignature = new THREE.AnimationClip('idle_signature', 3.0, [
      makePosTrack('hips', [0, 1.5, 3.0], [[0, 0.86, 0], [0, 0.875, 0], [0, 0.86, 0]]),
      makeQuatTrack('chest', [0, 0.8, 2.1, 3.0], [
        [0, 0, 0],
        [0.05, 0.16, 0],
        [-0.03, -0.12, 0],
        [0, 0, 0],
      ]),
      makeQuatTrack('rightArm', [0, 0.7, 1.5, 2.2, 3.0], [
        [0, 0, -0.09],
        [-1.08, -0.18, -0.1],
        [-1.08, -0.08, -0.1],
        [-0.65, -0.25, -0.14],
        [0, 0, -0.09],
      ]),
      makeQuatTrack('rightForeArm', [0, 0.7, 2.2, 3.0], [
        [-0.16, 0, 0],
        [-0.65, 0, 0],
        [-0.95, 0, 0],
        [-0.16, 0, 0],
      ]),
      makeQuatTrack('leftArm', [0, 0.7, 2.2, 3.0], [
        [0, 0, 0.09],
        [-0.54, 0.25, 0.1],
        [-0.54, 0.25, 0.1],
        [0, 0, 0.09],
      ]),
    ]);
  }

  // Smooth 4-beat Walk Cycle (0.8s loop)
  const walk = new THREE.AnimationClip('walk', 0.8, [
    makePosTrack('hips', [0, 0.2, 0.4, 0.6, 0.8], [
      [0, 0.85, 0],
      [0, 0.885, 0],
      [0, 0.85, 0],
      [0, 0.885, 0],
      [0, 0.85, 0],
    ]),
    makeQuatTrack('spine', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.06, -0.06, 0],
      [0.05, 0, 0],
      [0.06, 0.06, 0],
      [0.05, 0, 0],
      [0.06, -0.06, 0],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [-0.46, 0, 0],
      [0.02, 0, 0],
      [0.42, 0, 0],
      [0.05, 0, 0],
      [-0.46, 0, 0],
    ]),
    makeQuatTrack('leftLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.12, 0, 0],
      [0.18, 0, 0],
      [0.24, 0, 0],
      [0.64, 0, 0],
      [0.12, 0, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.42, 0, 0],
      [0.05, 0, 0],
      [-0.46, 0, 0],
      [0.02, 0, 0],
      [0.42, 0, 0],
    ]),
    makeQuatTrack('rightLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.24, 0, 0],
      [0.64, 0, 0],
      [0.12, 0, 0],
      [0.18, 0, 0],
      [0.24, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.4, 0.8], [
      [0.34, 0, 0.09],
      [-0.36, 0, 0.09],
      [0.34, 0, 0.09],
    ]),
    makeQuatTrack('rightArm', [0, 0.4, 0.8], [
      [-0.36, 0, -0.09],
      [0.34, 0, -0.09],
      [-0.36, 0, -0.09],
    ]),
    makeQuatTrack('leftForeArm', [0, 0.4, 0.8], [
      [-0.25, 0, 0],
      [-0.52, 0, 0],
      [-0.25, 0, 0],
    ]),
    makeQuatTrack('rightForeArm', [0, 0.4, 0.8], [
      [-0.52, 0, 0],
      [-0.25, 0, 0],
      [-0.52, 0, 0],
    ]),
  ]);

  // Dynamic Run Cycle (0.56s loop)
  const run = new THREE.AnimationClip('run', 0.56, [
    makePosTrack('hips', [0, 0.14, 0.28, 0.42, 0.56], [
      [0, 0.81, 0],
      [0, 0.9, 0],
      [0, 0.81, 0],
      [0, 0.9, 0],
      [0, 0.81, 0],
    ]),
    makeQuatTrack('spine', [0, 0.14, 0.28, 0.42, 0.56], [
      [0.18, -0.1, 0],
      [0.16, 0, 0],
      [0.18, 0.1, 0],
      [0.16, 0, 0],
      [0.18, -0.1, 0],
    ]),
    makeQuatTrack('head', [0, 0.28, 0.56], [
      [-0.1, 0.04, 0],
      [-0.1, -0.04, 0],
      [-0.1, 0.04, 0],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.14, 0.28, 0.42, 0.56], [
      [-0.86, 0, 0],
      [-0.08, 0, 0],
      [0.74, 0, 0],
      [-0.12, 0, 0],
      [-0.86, 0, 0],
    ]),
    makeQuatTrack('leftLeg', [0, 0.14, 0.28, 0.42, 0.56], [
      [0.24, 0, 0],
      [0.42, 0, 0],
      [0.48, 0, 0],
      [1.15, 0, 0],
      [0.24, 0, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.14, 0.28, 0.42, 0.56], [
      [0.74, 0, 0],
      [-0.12, 0, 0],
      [-0.86, 0, 0],
      [-0.08, 0, 0],
      [0.74, 0, 0],
    ]),
    makeQuatTrack('rightLeg', [0, 0.14, 0.28, 0.42, 0.56], [
      [0.48, 0, 0],
      [1.15, 0, 0],
      [0.24, 0, 0],
      [0.42, 0, 0],
      [0.48, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.28, 0.56], [
      [0.72, 0, 0.12],
      [-0.82, 0, 0.12],
      [0.72, 0, 0.12],
    ]),
    makeQuatTrack('rightArm', [0, 0.28, 0.56], [
      [-0.82, 0, -0.12],
      [0.72, 0, -0.12],
      [-0.82, 0, -0.12],
    ]),
    makeQuatTrack('leftForeArm', [0, 0.28, 0.56], [
      [-0.85, 0, 0],
      [-1.25, 0, 0],
      [-0.85, 0, 0],
    ]),
    makeQuatTrack('rightForeArm', [0, 0.28, 0.56], [
      [-1.25, 0, 0],
      [-0.85, 0, 0],
      [-1.25, 0, 0],
    ]),
  ]);

  const sprint = new THREE.AnimationClip('sprint', 0.44, [
    makePosTrack('hips', [0, 0.11, 0.22, 0.33, 0.44], [
      [0, 0.78, 0],
      [0, 0.91, 0],
      [0, 0.78, 0],
      [0, 0.91, 0],
      [0, 0.78, 0],
    ]),
    makeQuatTrack('spine', [0, 0.22, 0.44], [
      [0.28, -0.14, 0],
      [0.28, 0.14, 0],
      [0.28, -0.14, 0],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.22, 0.44], [
      [-1.02, 0, 0],
      [0.88, 0, 0],
      [-1.02, 0, 0],
    ]),
    makeQuatTrack('leftLeg', [0, 0.11, 0.22, 0.33, 0.44], [
      [0.22, 0, 0],
      [0.52, 0, 0],
      [0.56, 0, 0],
      [1.35, 0, 0],
      [0.22, 0, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.22, 0.44], [
      [0.88, 0, 0],
      [-1.02, 0, 0],
      [0.88, 0, 0],
    ]),
    makeQuatTrack('rightLeg', [0, 0.11, 0.22, 0.33, 0.44], [
      [0.56, 0, 0],
      [1.35, 0, 0],
      [0.22, 0, 0],
      [0.52, 0, 0],
      [0.56, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.22, 0.44], [
      [0.92, 0, 0.14],
      [-1.05, 0, 0.14],
      [0.92, 0, 0.14],
    ]),
    makeQuatTrack('rightArm', [0, 0.22, 0.44], [
      [-1.05, 0, -0.14],
      [0.92, 0, -0.14],
      [-1.05, 0, -0.14],
    ]),
    makeQuatTrack('leftForeArm', [0, 0.22, 0.44], [
      [-1.1, 0, 0],
      [-1.35, 0, 0],
      [-1.1, 0, 0],
    ]),
    makeQuatTrack('rightForeArm', [0, 0.22, 0.44], [
      [-1.35, 0, 0],
      [-1.1, 0, 0],
      [-1.35, 0, 0],
    ]),
  ]);

  const jump = new THREE.AnimationClip('jump', 0.8, [
    makePosTrack('hips', [0, 0.4, 0.8], [
      [0, 0.9, 0],
      [0, 0.93, 0],
      [0, 0.9, 0],
    ]),
    makeQuatTrack('spine', [0, 0.4, 0.8], [
      [-0.08, 0, 0],
      [-0.04, 0, 0],
      [-0.08, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.4, 0.8], [
      [-1.45, 0, 0.34],
      [-1.65, 0, 0.4],
      [-1.45, 0, 0.34],
    ]),
    makeQuatTrack('rightArm', [0, 0.4, 0.8], [
      [-1.45, 0, -0.34],
      [-1.65, 0, -0.4],
      [-1.45, 0, -0.34],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.4, 0.8], [
      [-0.68, 0, 0],
      [-0.82, 0, 0],
      [-0.68, 0, 0],
    ]),
    makeQuatTrack('leftLeg', [0, 0.4, 0.8], [
      [0.98, 0, 0],
      [1.15, 0, 0],
      [0.98, 0, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.4, 0.8], [
      [-0.28, 0, 0],
      [-0.45, 0, 0],
      [-0.28, 0, 0],
    ]),
    makeQuatTrack('rightLeg', [0, 0.4, 0.8], [
      [0.54, 0, 0],
      [0.72, 0, 0],
      [0.54, 0, 0],
    ]),
  ]);

  const land = new THREE.AnimationClip('land', 0.45, [
    makePosTrack('hips', [0, 0.16, 0.45], [
      [0, 0.86, 0],
      [0, 0.68, 0],
      [0, 0.86, 0],
    ]),
    makeQuatTrack('spine', [0, 0.16, 0.45], [
      [0.05, 0, 0],
      [0.3, 0, 0],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.16, 0.45], [
      [-0.1, 0, 0],
      [-0.78, 0, 0.08],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.16, 0.45], [
      [-0.1, 0, 0],
      [-0.78, 0, -0.08],
      [0, 0, 0],
    ]),
    makeQuatTrack('leftLeg', [0, 0.16, 0.45], [
      [0.15, 0, 0],
      [1.15, 0, 0],
      [0.04, 0, 0],
    ]),
    makeQuatTrack('rightLeg', [0, 0.16, 0.45], [
      [0.15, 0, 0],
      [1.15, 0, 0],
      [0.04, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.16, 0.45], [
      [0, 0, 0.12],
      [0.45, 0, 0.48],
      [0, 0, 0.1],
    ]),
    makeQuatTrack('rightArm', [0, 0.16, 0.45], [
      [0, 0, -0.12],
      [0.45, 0, -0.48],
      [0, 0, -0.1],
    ]),
  ]);

  const turn = new THREE.AnimationClip('turn', 0.65, [
    makePosTrack('hips', [0, 0.32, 0.65], [[0, 0.85, 0], [0, 0.87, 0], [0, 0.85, 0]]),
    makeQuatTrack('chest', [0, 0.32, 0.65], [
      [0.04, -0.25, 0.04],
      [0.04, 0.28, -0.04],
      [0.04, -0.25, 0.04],
    ]),
    makeQuatTrack('head', [0, 0.32, 0.65], [
      [0, -0.35, 0],
      [0, 0.35, 0],
      [0, -0.35, 0],
    ]),
    makeQuatTrack('leftUpLeg', [0, 0.32, 0.65], [
      [-0.25, 0.12, 0],
      [0.18, -0.1, 0],
      [-0.25, 0.12, 0],
    ]),
    makeQuatTrack('rightUpLeg', [0, 0.32, 0.65], [
      [0.18, -0.1, 0],
      [-0.25, 0.12, 0],
      [0.18, -0.1, 0],
    ]),
  ]);

  const lookAround = new THREE.AnimationClip('look_around', 2.4, [
    makePosTrack('hips', [0, 1.2, 2.4], [[0, 0.86, 0], [0, 0.87, 0], [0, 0.86, 0]]),
    makeQuatTrack('chest', [0, 0.7, 1.7, 2.4], [
      [0, 0, 0],
      [0, -0.18, 0],
      [0, 0.2, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('head', [0, 0.7, 1.7, 2.4], [
      [0, 0, 0],
      [-0.08, -0.45, 0.06],
      [-0.06, 0.45, -0.06],
      [0, 0, 0],
    ]),
    makeQuatTrack('leftArm', [0, 1.2, 2.4], [
      [0.05, 0, 0.14],
      [-0.12, 0, 0.2],
      [0.05, 0, 0.14],
    ]),
    makeQuatTrack('rightArm', [0, 1.2, 2.4], [
      [-0.1, 0, -0.14],
      [0.05, 0, -0.2],
      [-0.1, 0, -0.14],
    ]),
  ]);

  const interact = new THREE.AnimationClip('interact', 1.1, [
    makePosTrack('hips', [0, 0.45, 1.1], [[0, 0.86, 0], [0, 0.82, 0], [0, 0.86, 0]]),
    makeQuatTrack('spine', [0, 0.45, 1.1], [
      [0.02, 0, 0],
      [0.24, -0.12, 0],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('rightArm', [0, 0.45, 1.1], [
      [0, 0, -0.09],
      [-1.18, -0.16, -0.1],
      [0, 0, -0.09],
    ]),
    makeQuatTrack('rightForeArm', [0, 0.45, 1.1], [
      [-0.16, 0, 0],
      [-0.42, 0, 0],
      [-0.16, 0, 0],
    ]),
  ]);

  const wave = new THREE.AnimationClip('wave', 1.3, [
    makeQuatTrack('head', [0, 0.4, 0.8, 1.3], [
      [0, 0, 0],
      [-0.06, 0.12, -0.08],
      [-0.04, 0.08, 0.06],
      [0, 0, 0],
    ]),
    makeQuatTrack('rightArm', [0, 0.3, 0.65, 1.0, 1.3], [
      [0, 0, -0.12],
      [-2.35, 0, -0.35],
      [-2.35, 0, -0.62],
      [-2.35, 0, -0.32],
      [0, 0, -0.12],
    ]),
    makeQuatTrack('rightForeArm', [0, 0.3, 0.65, 1.0, 1.3], [
      [-0.16, 0, 0],
      [-0.45, 0, 0],
      [-0.2, 0, 0],
      [-0.5, 0, 0],
      [-0.16, 0, 0],
    ]),
  ]);

  const celebrate = new THREE.AnimationClip('celebrate', 1.2, [
    makePosTrack('hips', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0.86, 0],
      [0, 0.99, 0],
      [0, 0.86, 0],
      [0, 0.99, 0],
      [0, 0.86, 0],
    ]),
    makeQuatTrack('leftArm', [0, 0.3, 0.6, 0.9, 1.2], [
      [-2.1, 0, 0.4],
      [-2.55, 0, 0.55],
      [-2.05, 0, 0.35],
      [-2.55, 0, 0.55],
      [-2.1, 0, 0.4],
    ]),
    makeQuatTrack('rightArm', [0, 0.3, 0.6, 0.9, 1.2], [
      [-2.1, 0, -0.4],
      [-2.55, 0, -0.55],
      [-2.05, 0, -0.35],
      [-2.55, 0, -0.55],
      [-2.1, 0, -0.4],
    ]),
  ]);

  const crouch = new THREE.AnimationClip('crouch', 1.4, [
    makePosTrack('hips', [0, 0.7, 1.4], [[0, 0.6, 0], [0, 0.585, 0], [0, 0.6, 0]]),
    makeQuatTrack('spine', [0, 0.7, 1.4], [[0.28, 0, 0], [0.31, 0, 0], [0.28, 0, 0]]),
    makeQuatTrack('leftUpLeg', [0, 0.7, 1.4], [[-0.9, 0, 0.08], [-0.94, 0, 0.08], [-0.9, 0, 0.08]]),
    makeQuatTrack('rightUpLeg', [0, 0.7, 1.4], [[-0.9, 0, -0.08], [-0.94, 0, -0.08], [-0.9, 0, -0.08]]),
    makeQuatTrack('leftLeg', [0, 0.7, 1.4], [[1.35, 0, 0], [1.4, 0, 0], [1.35, 0, 0]]),
    makeQuatTrack('rightLeg', [0, 0.7, 1.4], [[1.35, 0, 0], [1.4, 0, 0], [1.35, 0, 0]]),
  ]);

  const pickup = new THREE.AnimationClip('pickup', 0.9, [
    makePosTrack('hips', [0, 0.45, 0.9], [[0, 0.86, 0], [0, 0.62, 0], [0, 0.86, 0]]),
    makeQuatTrack('spine', [0, 0.45, 0.9], [[0, 0, 0], [0.46, 0, 0], [0, 0, 0]]),
    makeQuatTrack('rightArm', [0, 0.45, 0.9], [[0, 0, -0.1], [-1.05, 0, -0.12], [0, 0, -0.1]]),
  ]);

  const climb = new THREE.AnimationClip('climb', 0.9, [
    makePosTrack('hips', [0, 0.45, 0.9], [[0, 0.86, 0], [0, 0.9, 0], [0, 0.86, 0]]),
    makeQuatTrack('leftArm', [0, 0.45, 0.9], [[-2.0, 0, 0.25], [-1.0, 0, 0.25], [-2.0, 0, 0.25]]),
    makeQuatTrack('rightArm', [0, 0.45, 0.9], [[-1.0, 0, -0.25], [-2.0, 0, -0.25], [-1.0, 0, -0.25]]),
    makeQuatTrack('leftUpLeg', [0, 0.45, 0.9], [[-0.25, 0, 0], [-0.92, 0, 0], [-0.25, 0, 0]]),
    makeQuatTrack('rightUpLeg', [0, 0.45, 0.9], [[-0.92, 0, 0], [-0.25, 0, 0], [-0.92, 0, 0]]),
    makeQuatTrack('leftLeg', [0, 0.45, 0.9], [[0.4, 0, 0], [1.15, 0, 0], [0.4, 0, 0]]),
    makeQuatTrack('rightLeg', [0, 0.45, 0.9], [[1.15, 0, 0], [0.4, 0, 0], [1.15, 0, 0]]),
  ]);

  return {
    idle,
    idle_signature: idleSignature,
    walk,
    run,
    sprint,
    jump,
    land,
    turn,
    look_around: lookAround,
    crouch,
    interact,
    celebrate,
    wave,
    pickup,
    climb,
  };
}
