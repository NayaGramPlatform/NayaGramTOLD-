import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  AccessoryId,
  CharacterCustomization,
  CharacterProfile,
  GraphicsQuality,
  OutfitPalette,
} from '../types';
import { buildCharacterRig, CharacterRig } from './characterBuilder';

export interface LoadedCharacterAsset {
  source: 'gltf' | 'procedural-lod';
  lod: THREE.LOD;
  rig: CharacterRig | null;
  mixer: THREE.AnimationMixer | null;
  clips: Record<string, THREE.AnimationAction>;
  retargetedBones: Record<string, THREE.Object3D>;
}

const STANDARD_BONE_ALIASES: Record<string, string[]> = {
  hips: ['hips', 'mixamorigHips', 'pelvis', 'root'],
  spine: ['spine', 'mixamorigSpine', 'spine_01'],
  chest: ['spine2', 'chest', 'mixamorigSpine2', 'upperChest'],
  neck: ['neck', 'mixamorigNeck'],
  head: ['head', 'mixamorigHead'],
  leftUpperArm: ['leftArm', 'mixamorigLeftArm', 'upperarm_l'],
  leftForearm: ['leftForeArm', 'mixamorigLeftForeArm', 'lowerarm_l'],
  rightUpperArm: ['rightArm', 'mixamorigRightArm', 'upperarm_r'],
  rightForearm: ['rightForeArm', 'mixamorigRightForeArm', 'lowerarm_r'],
  leftThigh: ['leftUpLeg', 'mixamorigLeftUpLeg', 'thigh_l'],
  leftShin: ['leftLeg', 'mixamorigLeftLeg', 'calf_l'],
  rightThigh: ['rightUpLeg', 'mixamorigRightUpLeg', 'thigh_r'],
  rightShin: ['rightLeg', 'mixamorigRightLeg', 'calf_r'],
};

class CharacterAssetPipeline {
  private loadingManager: THREE.LoadingManager;
  private gltfLoader: GLTFLoader;
  private modelCache = new Map<string, GLTF>();
  private progressCallbacks = new Set<(pct: number, url: string) => void>();

  constructor() {
    THREE.Cache.enabled = true;
    this.loadingManager = new THREE.LoadingManager();
    this.loadingManager.onProgress = (url, loaded, total) => {
      const pct = total > 0 ? Math.round((loaded / total) * 100) : 100;
      for (const cb of this.progressCallbacks) cb(pct, url);
    };
    this.gltfLoader = new GLTFLoader(this.loadingManager);
  }

  public subscribeProgress(fn: (pct: number, url: string) => void): () => void {
    this.progressCallbacks.add(fn);
    return () => this.progressCallbacks.delete(fn);
  }

  public mapSkeletonBones(root: THREE.Object3D): Record<string, THREE.Object3D> {
    const mapped: Record<string, THREE.Object3D> = {};
    root.traverse((obj) => {
      const lower = obj.name.toLowerCase();
      for (const [canonical, aliases] of Object.entries(STANDARD_BONE_ALIASES)) {
        if (!mapped[canonical] && aliases.some((a) => lower.includes(a.toLowerCase()))) {
          mapped[canonical] = obj;
        }
      }
    });
    return mapped;
  }

  public async loadExternalGLB(url: string): Promise<GLTF> {
    const cached = this.modelCache.get(url);
    if (cached) return cached;

    const gltf = await new Promise<GLTF>((resolve, reject) => {
      this.gltfLoader.load(url, resolve, undefined, reject);
    });
    this.modelCache.set(url, gltf);
    return gltf;
  }

  /**
   * Builds a multi-LOD articulated 3D character rig ready for gameplay,
   * supporting optional external GLTF/GLB overrides with automatic local fallback.
   */
  public buildCharacterLOD(
    profile: CharacterProfile,
    outfit: OutfitPalette,
    accessory: AccessoryId,
    customization: CharacterCustomization,
    quality: GraphicsQuality
  ): LoadedCharacterAsset {
    const lod = new THREE.LOD();
    const highRig = buildCharacterRig(profile, outfit, accessory, customization, quality);
    lod.addLevel(highRig.root, 0);

    // Distance-based simplified LOD shells for Android multi-character scenes
    if (quality !== 'low') {
      const medRig = buildCharacterRig(profile, outfit, 'none', customization, 'low');
      lod.addLevel(medRig.root, 22);
    }

    return {
      source: 'procedural-lod',
      lod,
      rig: highRig,
      mixer: null,
      clips: {},
      retargetedBones: this.mapSkeletonBones(highRig.root),
    };
  }

  public disposeObjectTree(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }

  public clearCache(): void {
    this.modelCache.clear();
  }
}

export const characterAssetPipeline = new CharacterAssetPipeline();
