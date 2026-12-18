import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AdventureSavedRun,
  CharacterAnimState,
  CharacterExpression,
  CharacterId,
  CreativeProp,
  CreativePropKind,
  GameModeId,
  GraphicsQuality,
  LiveSessionStats,
  PlayerSaveState,
} from '../types';
import { QS_CHARACTERS, QS_OUTFITS } from '../storage/gameSave';
import { gameSynth } from '../audio/soundSynth';
import { characterVoice } from '../audio/characterVoice';
import { ADVENTURE_CHAPTERS, COSMOS_NODES, OASIS_NPCS } from '../data/worldContent';
import { CHARACTER_STORIES } from '../data/characterUniverse';
import { characterAssetPipeline } from '../three/characterAssetPipeline';
import {
  animateCharacterRig,
  buildCharacterRig,
  buildHoverGlider,
  CharacterRig,
} from '../three/characterBuilder';
import {
  ADVENTURE_FINISH_DISTANCE,
  AdventureWorldObjects,
  buildAdventureScene,
  buildCreativeScene,
  buildEducationScene,
  buildMultiplayerPlazaScene,
  buildOpenWorldScene,
  buildPuzzleScene,
  buildRacingScene,
  CreativeWorldObjects,
  EducationWorldObjects,
  MultiplayerWorldObjects,
  OpenWorldObjects,
  PuzzleWorldObjects,
  RacingWorldObjects,
  syncCreativePropsGroup,
} from '../three/worldBuilders';

// Pre-allocated math helpers (zero per-frame GC allocation)
const _camTarget = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export interface VirtualInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1
  jumpQueued: boolean;
  crouching: boolean;
  sprintHeld: boolean;
  waveQueued: boolean;
  laneDelta: -1 | 0 | 1;
  placeQueued: boolean;
  puzzlePickQueued: number | null;
  puzzleReplayQueued: boolean;
}

interface QSViewportProps {
  save: PlayerSaveState;
  mode: GameModeId;
  paused: boolean;
  restartNonce: number;
  resumeFromSavedRunNonce: number;
  selectedCreativeKind: CreativePropKind;
  selectedCreativeColor: string;
  selectedCreativeRotation: number;
  selectedCreativeScale: number;
  focusedCosmosId: string | null;
  localCompanionEnabled: boolean;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  onStatsChange: (stats: LiveSessionStats) => void;
  onCollectPoints: (amount: number, source: 'orb' | 'relic' | 'puzzle' | 'race' | 'npc') => void;
  onCollectRelicId: (relicId: string) => void;
  onAdventureCheckpoint: (run: AdventureSavedRun) => void;
  onAdventureVictory: (finalScore: number) => void;
  onInspectCosmos: (cosmosId: string) => void;
  onMeetNpc: (npcId: string) => void;
  onMeetAlly: (allyId: CharacterId) => void;
  onRaceFinish: (lapTimeSec: number) => void;
  onPlaceCreativeProp: (prop: CreativeProp) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const QSViewport: React.FC<QSViewportProps> = ({
  save,
  mode,
  paused,
  restartNonce,
  resumeFromSavedRunNonce,
  selectedCreativeKind,
  selectedCreativeColor,
  selectedCreativeRotation,
  selectedCreativeScale,
  focusedCosmosId,
  localCompanionEnabled,
  virtualInputRef,
  onStatsChange,
  onCollectPoints,
  onCollectRelicId,
  onAdventureCheckpoint,
  onAdventureVictory,
  onInspectCosmos,
  onMeetNpc,
  onMeetAlly,
  onRaceFinish,
  onPlaceCreativeProp,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [isPausedBg, setIsPausedBg] = useState(false);
  const [recoverAttempt, setRecoverAttempt] = useState(0);

  const saveRef = useRef(save);
  saveRef.current = save;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const focusedCosmosRef = useRef(focusedCosmosId);
  focusedCosmosRef.current = focusedCosmosId;
  const companionRef = useRef(localCompanionEnabled);
  companionRef.current = localCompanionEnabled;

  const creativeToolRef = useRef({
    kind: selectedCreativeKind,
    color: selectedCreativeColor,
    rotation: selectedCreativeRotation,
    scale: selectedCreativeScale,
  });
  creativeToolRef.current = {
    kind: selectedCreativeKind,
    color: selectedCreativeColor,
    rotation: selectedCreativeRotation,
    scale: selectedCreativeScale,
  };

  const callbacksRef = useRef({
    onStatsChange,
    onCollectPoints,
    onCollectRelicId,
    onAdventureCheckpoint,
    onAdventureVictory,
    onInspectCosmos,
    onMeetNpc,
    onMeetAlly,
    onRaceFinish,
    onPlaceCreativeProp,
  });
  callbacksRef.current = {
    onStatsChange,
    onCollectPoints,
    onCollectRelicId,
    onAdventureCheckpoint,
    onAdventureVictory,
    onInspectCosmos,
    onMeetNpc,
    onMeetAlly,
    onRaceFinish,
    onPlaceCreativeProp,
  };

  const sceneControlRef = useRef<{
    rebuildWorld: (m: GameModeId, useSavedAdventureRun: boolean) => void;
    rebuildAvatar: () => void;
    applyGraphics: (q: GraphicsQuality) => void;
    syncCreative: (items: CreativeProp[]) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl && saveRef.current.graphics !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const updatePixelRatio = (q: GraphicsQuality) => {
      if (isSoftwareGl) {
        renderer.setPixelRatio(1);
        return;
      }
      const cap = q === 'high' ? 2 : q === 'medium' ? 1.5 : 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    };
    updatePixelRatio(saveRef.current.graphics);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06162d);
    scene.fog = new THREE.FogExp2(0x06162d, 0.0115);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.15, 240);
    camera.position.set(0, 4.8, 9.2);

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f2e3a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(22, 34, 18);
    keyLight.castShadow = !isSoftwareGl && saveRef.current.graphics !== 'low';
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -28;
    keyLight.shadow.camera.right = 28;
    keyLight.shadow.camera.top = 28;
    keyLight.shadow.camera.bottom = -28;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 90;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-18, 12, -22);
    scene.add(rimLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    let rig: CharacterRig | null = null;
    let glider: THREE.Group | null = null;
    let advData: AdventureWorldObjects | null = null;
    let openData: OpenWorldObjects | null = null;
    let raceData: RacingWorldObjects | null = null;
    let puzzleData: PuzzleWorldObjects | null = null;
    let creativeData: CreativeWorldObjects | null = null;
    let eduData: EducationWorldObjects | null = null;
    let mpData: MultiplayerWorldObjects | null = null;

    const keys: Record<string, boolean> = {};
    let laneIndex = 1;
    const laneXs = [-2.8, 0, 2.8];
    let actorX = 0;
    let actorY = 0;
    let actorZ = 0;
    let actorVelY = 0;
    let actorYaw = 0;
    let advSpeed = 11.5;
    let advDistance = 0;
    let advCheckpoint = 0;
    let advOrbsInRun = 0;
    const ADV_ORB_TARGET = 12;
    let invulnTimer = 0;
    let landingPulse = 0;
    let interactPulse = 0;
    let waveTimer = 0;
    let pickupPulse = 0;
    let celebrateTimer = 0;
    let climbTimer = 0;
    let currentAnimState: CharacterAnimState = 'idle';
    let currentExpression: CharacterExpression = 'friendly';
    let hearts = 3;
    let maxHearts = 3;
    let sessionScore = 0;
    let combo = 0;
    let trapped = false;
    let victory = false;

    // Racing state
    let raceAngle = 0;
    let raceRadiusOffset = 0;
    let raceAngularSpeed = 0;
    let raceLap = 1;
    const totalLaps = 3;
    let raceLapTime = 0;
    let raceCheckpointIdx = 0;
    let raceRank = 1;
    let boostTimer = 0;

    // Puzzle state
    let puzzleSequence: number[] = [];
    let puzzleInputIdx = 0;
    let puzzleRound = 1;
    const PUZZLE_TOTAL_ROUNDS = 4;
    let puzzleRevealTimer = 0;
    let puzzleShowing = false;

    // Orbit state
    let eduAzimuth = 0.45;
    let eduElevation = 0.52;
    let eduDistance = 30;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let pointerDownTime = 0;
    let swipeStartX = 0;
    let swipeStartY = 0;

    const activePrompt = { bn: null as string | null, en: null as string | null };
    const collectedRelicIds = new Set<string>(saveRef.current.collectedRelicIds);

    const disposeObjectTree = (obj: THREE.Object3D) => {
      characterAssetPipeline.disposeObjectTree(obj);
    };

    const rebuildAvatar = () => {
      const charProf =
        QS_CHARACTERS.find((c) => c.id === saveRef.current.selectedCharacter) ?? QS_CHARACTERS[0];
      const outfit =
        QS_OUTFITS.find((o) => o.id === saveRef.current.selectedOutfit) ?? QS_OUTFITS[0];

      if (rig) {
        scene.remove(rig.root);
        disposeObjectTree(rig.root);
      }
      if (glider) {
        scene.remove(glider);
        disposeObjectTree(glider);
      }

      rig = buildCharacterRig(
        charProf,
        outfit,
        saveRef.current.selectedAccessory,
        saveRef.current.customization,
        saveRef.current.graphics
      );
      rig.root.visible = modeRef.current !== 'racing' && modeRef.current !== 'education';
      scene.add(rig.root);

      glider = buildHoverGlider(outfit);
      glider.visible = modeRef.current === 'racing';
      scene.add(glider);
    };

    const startPuzzleRound = (round: number) => {
      puzzleRound = round;
      const seqLen = Math.min(6, round + 2);
      puzzleSequence = Array.from(
        { length: seqLen },
        (_, i) => (i * 3 + round + Math.floor(Math.random() * 4)) % 4
      );
      puzzleInputIdx = 0;
      puzzleRevealTimer = 0;
      puzzleShowing = true;
      activePrompt.bn = `ধাপ ${round}/${PUZZLE_TOTAL_ROUNDS}: উজ্জ্বল স্তম্ভগুলোর ক্রম লক্ষ্য করুন (${seqLen}টি)`;
      activePrompt.en = `Round ${round}/${PUZZLE_TOTAL_ROUNDS}: Watch the crystal pattern (${seqLen} steps)`;
    };

    const handlePuzzlePick = (picked: number) => {
      if (modeRef.current !== 'puzzle' || !puzzleData || puzzleShowing || victory || pausedRef.current) {
        return;
      }
      const expected = puzzleSequence[puzzleInputIdx];
      if (picked === expected) {
        gameSynth.play('puzzle');
        const mat = puzzleData.pillars[picked].crystal.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 1.6;
        window.setTimeout(() => {
          mat.emissiveIntensity = 0.25;
        }, 260);
        puzzleInputIdx++;
        if (puzzleInputIdx >= puzzleSequence.length) {
          sessionScore += 75;
          interactPulse = 1;
          callbacksRef.current.onCollectPoints(75, 'puzzle');
          gameSynth.play('win');
          if (puzzleRound >= PUZZLE_TOTAL_ROUNDS) {
            victory = true;
            activePrompt.bn = 'অসাধারণ! হিকমাহ চেম্বারের চারটি ধাপই সমাধান হয়েছে!';
            activePrompt.en = 'Brilliant! All 4 Hikmah Chamber rounds mastered!';
          } else {
            startPuzzleRound(puzzleRound + 1);
          }
        }
      } else {
        gameSynth.play('trap');
        activePrompt.bn = 'ক্রমটি মেলেনি—মনোযোগ দিয়ে আবার দেখুন!';
        activePrompt.en = 'Wrong order—watch the crystal sequence again!';
        startPuzzleRound(puzzleRound);
      }
    };

    const rebuildWorld = (m: GameModeId, useSavedAdventureRun: boolean) => {
      while (worldGroup.children.length > 0) {
        const ch = worldGroup.children[0];
        worldGroup.remove(ch);
        disposeObjectTree(ch);
      }

      advData = null;
      openData = null;
      raceData = null;
      puzzleData = null;
      creativeData = null;
      eduData = null;
      mpData = null;
      collectedRelicIds.clear();
      saveRef.current.collectedRelicIds.forEach((id) => collectedRelicIds.add(id));

      const charProf =
        QS_CHARACTERS.find((c) => c.id === saveRef.current.selectedCharacter) ?? QS_CHARACTERS[0];
      maxHearts = 3 + charProf.shieldCharges + (saveRef.current.upgrades.shield - 1);
      hearts = maxHearts;
      sessionScore = 0;
      combo = 0;
      trapped = false;
      victory = false;
      invulnTimer = 0;
      landingPulse = 0;
      interactPulse = 0;
      waveTimer = 0;
      pickupPulse = 0;
      celebrateTimer = 0;
      climbTimer = 0;
      currentAnimState = 'idle';
      currentExpression = 'friendly';
      actorX = 0;
      actorY = 0;
      actorZ = 0;
      actorVelY = 0;
      actorYaw = 0;
      laneIndex = 1;
      advSpeed = 11.5 * charProf.speedBonus * (1 + (saveRef.current.upgrades.boots - 1) * 0.08);
      advDistance = 0;
      advCheckpoint = 0;
      advOrbsInRun = 0;
      activePrompt.bn = null;
      activePrompt.en = null;

      const worldScene = new THREE.Scene();
      if (m === 'adventure') {
        const savedRun = useSavedAdventureRun ? saveRef.current.adventureSavedRun : null;
        if (savedRun) {
          advDistance = savedRun.distance;
          advCheckpoint = savedRun.checkpoint;
          sessionScore = savedRun.sessionScore;
          advOrbsInRun = savedRun.orbsInRun;
          hearts = Math.min(maxHearts, Math.max(1, savedRun.hearts));
          if (savedRun.checkpoint > 0) {
            activePrompt.bn = `চেকপয়েন্ট ${savedRun.checkpoint} থেকে পুনরায় যাত্রা শুরু হয়েছে!`;
            activePrompt.en = `Resumed from Checkpoint ${savedRun.checkpoint}!`;
          }
        }
        scene.background = new THREE.Color(0x061932);
        (scene.fog as THREE.FogExp2).color.setHex(0x061932);
        (scene.fog as THREE.FogExp2).density = 0.012;
        advData = buildAdventureScene(worldScene, renderer, advDistance);
        actorZ = 0;
        actorYaw = Math.PI;
      } else if (m === 'openworld') {
        scene.background = new THREE.Color(0x08223d);
        (scene.fog as THREE.FogExp2).color.setHex(0x08223d);
        (scene.fog as THREE.FogExp2).density = 0.0085;
        openData = buildOpenWorldScene(
          worldScene,
          renderer,
          saveRef.current.collectedRelicIds,
          saveRef.current.selectedCharacter,
          saveRef.current.graphics
        );
        actorZ = 10;
        actorYaw = Math.PI;
      } else if (m === 'racing') {
        scene.background = new THREE.Color(0x071630);
        (scene.fog as THREE.FogExp2).color.setHex(0x071630);
        (scene.fog as THREE.FogExp2).density = 0.0075;
        raceData = buildRacingScene(worldScene, renderer);
        raceAngle = 0;
        raceRadiusOffset = 0;
        raceAngularSpeed = 0;
        raceLap = 1;
        raceLapTime = 0;
        raceCheckpointIdx = 0;
        raceRank = 4;
        boostTimer = 0;
      } else if (m === 'puzzle') {
        scene.background = new THREE.Color(0x111536);
        (scene.fog as THREE.FogExp2).color.setHex(0x111536);
        (scene.fog as THREE.FogExp2).density = 0.011;
        puzzleData = buildPuzzleScene(worldScene, renderer);
        actorZ = 7;
        actorYaw = Math.PI;
        startPuzzleRound(1);
      } else if (m === 'creative') {
        scene.background = new THREE.Color(0x07203a);
        (scene.fog as THREE.FogExp2).color.setHex(0x07203a);
        (scene.fog as THREE.FogExp2).density = 0.009;
        creativeData = buildCreativeScene(
          worldScene,
          renderer,
          saveRef.current.creativeStructures
        );
        actorZ = 6;
        actorYaw = Math.PI;
      } else if (m === 'education') {
        scene.background = new THREE.Color(0x040e22);
        (scene.fog as THREE.FogExp2).color.setHex(0x040e22);
        (scene.fog as THREE.FogExp2).density = 0.006;
        eduData = buildEducationScene(worldScene, renderer);
        eduAzimuth = 0.45;
        eduElevation = 0.52;
        eduDistance = 30;
      } else {
        scene.background = new THREE.Color(0x0b1736);
        (scene.fog as THREE.FogExp2).color.setHex(0x0b1736);
        (scene.fog as THREE.FogExp2).density = 0.01;
        mpData = buildMultiplayerPlazaScene(
          worldScene,
          renderer,
          saveRef.current.selectedCharacter,
          saveRef.current.graphics
        );
        actorZ = 2;
        actorYaw = 0;
      }

      while (worldScene.children.length > 0) {
        worldGroup.add(worldScene.children[0]);
      }

      if (rig) rig.root.visible = m !== 'racing' && m !== 'education';
      if (glider) glider.visible = m === 'racing';
      camera.fov = 60;
      camera.updateProjectionMatrix();
    };

    rebuildAvatar();
    rebuildWorld(modeRef.current, true);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    sceneControlRef.current = {
      rebuildWorld,
      rebuildAvatar,
      applyGraphics: (q) => {
        updatePixelRatio(q);
        renderer.shadowMap.enabled = !isSoftwareGl && q !== 'low';
        keyLight.castShadow = !isSoftwareGl && q !== 'low';
      },
      syncCreative: (items) => {
        if (creativeData) {
          syncCreativePropsGroup(creativeData.placedRoot, items);
        }
      },
    };

    const triggerLane = (delta: -1 | 1) => {
      if (modeRef.current !== 'adventure' || trapped || victory || pausedRef.current) return;
      const next = Math.max(0, Math.min(2, laneIndex + delta));
      if (next !== laneIndex) {
        laneIndex = next;
        gameSynth.play('dash');
      }
    };

    const triggerJump = () => {
      if (trapped || victory || pausedRef.current) return;
      if (
        actorY <= 0.05 &&
        (modeRef.current === 'adventure' ||
          modeRef.current === 'openworld' ||
          modeRef.current === 'creative')
      ) {
        actorVelY = 9.4;
        gameSynth.play('jump');
      }
    };

    const triggerCreativePlace = () => {
      if (modeRef.current !== 'creative' || !creativeData || pausedRef.current) return;
      const px = Number((actorX + Math.sin(actorYaw) * 3.4).toFixed(2));
      const pz = Number((actorZ + Math.cos(actorYaw) * 3.4).toFixed(2));
      const newProp: CreativeProp = {
        id: `prop_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        kind: creativeToolRef.current.kind,
        colorHex: creativeToolRef.current.color,
        x: px,
        z: pz,
        rotationY: creativeToolRef.current.rotation,
        scale: creativeToolRef.current.scale,
      };
      interactPulse = 1;
      gameSynth.play('puzzle');
      callbacksRef.current.onPlaceCreativeProp(newProp);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;
      keys[e.code] = true;
      gameSynth.unlock();

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (modeRef.current === 'adventure') triggerLane(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (modeRef.current === 'adventure') triggerLane(1);
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (modeRef.current === 'adventure') triggerJump();
      } else if (e.code === 'KeyF') {
        waveTimer = 1.6;
        currentExpression = 'happy';
        gameSynth.play('ui');
      } else if (e.code === 'KeyE') {
        if (modeRef.current === 'creative') triggerCreativePlace();
      } else if (modeRef.current === 'puzzle') {
        if (e.code === 'Digit1') handlePuzzlePick(0);
        if (e.code === 'Digit2') handlePuzzlePick(1);
        if (e.code === 'Digit3') handlePuzzlePick(2);
        if (e.code === 'Digit4') handlePuzzlePick(3);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const canvas = renderer.domElement;

    const handleSceneClick = (clientX: number, clientY: number) => {
      if (pausedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_rayMouse, camera);

      if (modeRef.current === 'puzzle' && puzzleData && !puzzleShowing && !victory) {
        const targets = puzzleData.pillars.flatMap((p) => [p.pedestal, p.crystal]);
        const hits = _raycaster.intersectObjects(targets, false);
        if (hits.length > 0) {
          const picked = hits[0].object.userData.pillarIndex as number;
          handlePuzzlePick(picked);
          return;
        }
      }

      if (modeRef.current === 'education' && eduData) {
        const targets = eduData.bodies.map((b) => b.mesh);
        const hits = _raycaster.intersectObjects(targets, true);
        if (hits.length > 0) {
          const cid = hits[0].object.userData.cosmosId as string | undefined;
          if (cid) {
            const node = COSMOS_NODES.find((n) => n.id === cid);
            if (node) {
              gameSynth.play('ui');
              callbacksRef.current.onInspectCosmos(cid);
            }
            return;
          }
        }
      }

      if (modeRef.current === 'adventure' && !trapped && !victory) {
        if (clientX - rect.left < rect.width * 0.44) {
          triggerLane(-1);
        } else if (clientX - rect.left > rect.width * 0.56) {
          triggerLane(1);
        } else {
          triggerJump();
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      gameSynth.unlock();
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
      pointerDownTime = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      if (
        modeRef.current === 'education' ||
        modeRef.current === 'puzzle' ||
        modeRef.current === 'multiplayer'
      ) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        eduAzimuth -= dx * 0.007;
        eduElevation = THREE.MathUtils.clamp(eduElevation + dy * 0.005, 0.2, 1.25);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const dx = e.clientX - swipeStartX;
      const dy = e.clientY - swipeStartY;
      const elapsed = performance.now() - pointerDownTime;

      if (
        modeRef.current === 'adventure' &&
        !pausedRef.current &&
        elapsed < 380 &&
        (Math.abs(dx) > 36 || dy < -36)
      ) {
        if (Math.abs(dx) > Math.abs(dy)) {
          triggerLane(dx > 0 ? 1 : -1);
        } else if (dy < -36) {
          triggerJump();
        }
        return;
      }

      if (Math.hypot(dx, dy) < 12) {
        handleSceneClick(e.clientX, e.clientY);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (modeRef.current === 'education') {
        eduDistance = THREE.MathUtils.clamp(eduDistance + e.deltaY * 0.015, 12, 48);
      }
    };

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };

    const onContextRestored = () => {
      setWebglError(false);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    resizeObserver?.observe(container);

    let lastTickMs = performance.now();
    const startMs = lastTickMs;
    let frameId = 0;
    let disposed = false;
    let backgroundPaused = false;
    let lastHudEmit = 0;
    let lastNearestNpc = '';
    let lastNearestAlly = '';
    let firstFrameSignaled = false;
    let fpsFrames = 0;
    let fpsLastSample = lastTickMs;
    let currentFps = 60;
    let simElapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let polls = 0;
        const poll = () => {
          if (disposed || backgroundPaused) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          polls++;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED && polls < 24) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const emitHud = (elapsed: number, speedKmh = 0) => {
      const activeM = modeRef.current;
      const chapterIdx = Math.min(
        ADVENTURE_CHAPTERS.length - 1,
        Math.floor((advDistance / ADVENTURE_FINISH_DISTANCE) * ADVENTURE_CHAPTERS.length)
      );

      let objectiveBn: string | null = null;
      let objectiveEn: string | null = null;

      if (activeM === 'adventure') {
        const remainingM = Math.max(0, Math.round(ADVENTURE_FINISH_DISTANCE - advDistance));
        objectiveBn = `চেকপয়েন্ট ${advCheckpoint}/৩ · তোরণ বাকি ${remainingM}মি`;
        objectiveEn = `Checkpoints ${advCheckpoint}/3 · Sanctuary ${remainingM}m ahead`;
      } else if (activeM === 'openworld') {
        objectiveBn = `রিলিক ${collectedRelicIds.size}/6 · প্রাজ্ঞ গাইড ${saveRef.current.npcMet.length}/4`;
        objectiveEn = `Relics ${collectedRelicIds.size}/6 · Elders ${saveRef.current.npcMet.length}/4`;
      } else if (activeM === 'racing') {
        objectiveBn = `অবস্থান #${raceRank}/4 · ল্যাপ ${raceLap}/${totalLaps}`;
        objectiveEn = `Position #${raceRank}/4 · Lap ${raceLap}/${totalLaps}`;
      } else if (activeM === 'puzzle') {
        objectiveBn = `ধাপ ${puzzleRound}/${PUZZLE_TOTAL_ROUNDS} · স্তম্ভ ${puzzleInputIdx}/${puzzleSequence.length}`;
        objectiveEn = `Round ${puzzleRound}/${PUZZLE_TOTAL_ROUNDS} · Pillar ${puzzleInputIdx}/${puzzleSequence.length}`;
      }

      callbacksRef.current.onStatsChange({
        mode: activeM,
        sessionScore,
        hearts,
        maxHearts,
        speedKmh: Math.round(speedKmh),
        fps: currentFps,
        lap: raceLap,
        totalLaps,
        lapTimeSec: raceLapTime,
        raceRank,
        raceTotalRacers: 4,
        puzzleStep: puzzleInputIdx,
        puzzleTotal: puzzleSequence.length,
        puzzleRound,
        creativeCount: saveRef.current.creativeStructures.length,
        combo,
        adventureProgressPct: Math.min(
          100,
          Math.round((advDistance / ADVENTURE_FINISH_DISTANCE) * 100)
        ),
        adventureCheckpoint: advCheckpoint,
        adventureTotalCheckpoints: 3,
        adventureOrbsCollected: advOrbsInRun,
        adventureOrbTarget: ADV_ORB_TARGET,
        openRelicsCollected: collectedRelicIds.size,
        openRelicsTotal: 6,
        animState: currentAnimState,
        expression: currentExpression,
        chapterBn: ADVENTURE_CHAPTERS[chapterIdx].bn,
        chapterEn: ADVENTURE_CHAPTERS[chapterIdx].en,
        objectiveBn,
        objectiveEn,
        promptBn: activePrompt.bn,
        promptEn: activePrompt.en,
        paused: pausedRef.current,
        trapped,
        victory,
      });
      lastHudEmit = elapsed;
    };

    const tick = () => {
      if (disposed || backgroundPaused) return;
      const nowMs = performance.now();
      const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - lastTickMs) / 1000));
      lastTickMs = nowMs;

      fpsFrames++;
      if (nowMs - fpsLastSample >= 500) {
        currentFps = Math.max(1, Math.round((fpsFrames * 1000) / (nowMs - fpsLastSample)));
        fpsFrames = 0;
        fpsLastSample = nowMs;
      }

      const dt = pausedRef.current ? 0 : rawDt;
      simElapsed += dt;
      const elapsed = simElapsed;
      const wallElapsed = (nowMs - startMs) / 1000;
      const activeMode = modeRef.current;
      const curSave = saveRef.current;
      const charProf =
        QS_CHARACTERS.find((c) => c.id === curSave.selectedCharacter) ?? QS_CHARACTERS[0];
      const magnetRadius =
        (1.35 + (curSave.upgrades.lantern - 1) * 0.25) * charProf.magnetBonus;
      const speedMult = charProf.speedBonus * (1 + (curSave.upgrades.boots - 1) * 0.08);
      const vIn = virtualInputRef.current;

      if (!pausedRef.current) {
        if (vIn.laneDelta !== 0) {
          triggerLane(vIn.laneDelta);
          vIn.laneDelta = 0;
        }
        if (vIn.jumpQueued) {
          triggerJump();
          vIn.jumpQueued = false;
        }
        if (vIn.placeQueued) {
          triggerCreativePlace();
          vIn.placeQueued = false;
        }
        if (vIn.puzzlePickQueued !== null) {
          handlePuzzlePick(vIn.puzzlePickQueued);
          vIn.puzzlePickQueued = null;
        }
        if (vIn.waveQueued) {
          waveTimer = 1.6;
          currentExpression = 'happy';
          vIn.waveQueued = false;
        }
        if (vIn.puzzleReplayQueued) {
          vIn.puzzleReplayQueued = false;
          if (activeMode === 'puzzle' && !victory) {
            startPuzzleRound(puzzleRound);
          }
        }
      }

      if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
      if (landingPulse > 0) landingPulse = Math.max(0, landingPulse - dt * 3.4);
      if (interactPulse > 0) interactPulse = Math.max(0, interactPulse - dt * 1.4);
      if (waveTimer > 0) waveTimer = Math.max(0, waveTimer - dt);
      if (pickupPulse > 0) pickupPulse = Math.max(0, pickupPulse - dt * 2.2);
      if (celebrateTimer > 0) celebrateTimer = Math.max(0, celebrateTimer - dt);
      if (climbTimer > 0) climbTimer = Math.max(0, climbTimer - dt);

      const isCrouching = Boolean(keys['KeyC'] || keys['ShiftRight'] || vIn.crouching);
      const isSprinting = Boolean(keys['ShiftLeft'] || vIn.sprintHeld);

      // 1. ADVENTURE WORLD (First Playable Campaign World)
      if (activeMode === 'adventure' && advData && rig) {
        const activeRun = !trapped && !victory && !pausedRef.current;
        const speed = activeRun
          ? advSpeed * (1 + Math.min(0.45, advDistance / 420)) * (isSprinting ? 1.22 : 1)
          : 0;

        advDistance += speed * dt;
        advData.trackTex.offset.y -= dt * speed * 0.16;
        for (const arch of advData.arches) {
          arch.position.z += dt * speed;
          if (arch.position.z > 12) arch.position.z -= 132;
        }

        // Move & check Checkpoint / Finish Gates
        for (const gate of advData.gates) {
          if (gate.group.visible) {
            gate.group.position.z = -(gate.triggerDistance - advDistance);
            gate.ring.rotation.z = Math.sin(elapsed * 2 + gate.index) * 0.08;
            if (!gate.triggered && Math.abs(advDistance - gate.triggerDistance) < 5) {
              climbTimer = Math.max(climbTimer, 0.35);
            }
            if (!gate.triggered && advDistance >= gate.triggerDistance) {
              gate.triggered = true;
              interactPulse = 1;
              celebrateTimer = 1.4;
              currentExpression = 'happy';
              if (gate.kind === 'checkpoint') {
                advCheckpoint = gate.index;
                sessionScore += 40;
                hearts = Math.min(maxHearts, hearts + 1);
                gameSynth.play('puzzle');
                activePrompt.bn = `চেকপয়েন্ট ${gate.index}/৩ অতিক্রান্ত! (+৪০ পয়েন্ট ও সেভ সম্পন্ন)`;
                activePrompt.en = `Checkpoint ${gate.index}/3 Reached! (+40 pts & Run Saved)`;
                callbacksRef.current.onCollectPoints(40, 'orb');
                callbacksRef.current.onAdventureCheckpoint({
                  checkpoint: advCheckpoint,
                  distance: gate.triggerDistance,
                  sessionScore,
                  orbsInRun: advOrbsInRun,
                  hearts,
                  updatedAt: Date.now(),
                });
              } else {
                victory = true;
                sessionScore += 150;
                celebrateTimer = 4.0;
                gameSynth.play('win');
                activePrompt.bn = 'অভিনন্দন! আপনি শান্তির তোরণে পৌঁছে অ্যাডভেঞ্চার জয় করেছেন!';
                activePrompt.en = 'Victory! You crossed the Sanctuary Gate!';
                callbacksRef.current.onCollectPoints(150, 'orb');
                callbacksRef.current.onAdventureVictory(sessionScore);
              }
            }
            if (gate.group.position.z > 14) {
              gate.group.visible = false;
            }
          }
        }

        const targetX = laneXs[laneIndex];
        const prevX = actorX;
        actorX = THREE.MathUtils.damp(actorX, targetX, 13, dt);
        if (actorY > 0 || actorVelY > 0) {
          actorY += actorVelY * dt;
          actorVelY -= 25 * dt;
          if (actorY <= 0) {
            actorY = 0;
            actorVelY = 0;
            landingPulse = 1;
          }
        }

        for (const orb of advData.orbs) {
          orb.position.z += dt * speed;
          orb.rotation.y += dt * 2.5;
          if (orb.position.z > 9) {
            orb.position.z -= 105;
            orb.position.x = laneXs[Math.floor(Math.random() * 3)];
            orb.visible = true;
          }
          if (activeRun && orb.visible) {
            const dist = Math.hypot(orb.position.x - actorX, orb.position.z - actorZ);
            if (dist < magnetRadius + 0.5 && Math.abs(orb.position.y - (actorY + 0.9)) < 1.35) {
              orb.visible = false;
              sessionScore += 15;
              advOrbsInRun++;
              combo++;
              pickupPulse = 0.85;
              currentExpression = 'happy';
              gameSynth.play('collect');
              callbacksRef.current.onCollectPoints(15, 'orb');
            }
          }
        }

        for (const trap of advData.traps) {
          trap.position.z += dt * speed;
          if (trap.position.z > 9) {
            trap.position.z -= 96;
            trap.position.x = laneXs[Math.floor(Math.random() * 3)];
          }
          if (activeRun && invulnTimer <= 0) {
            const dx = Math.abs(trap.position.x - actorX);
            const dz = Math.abs(trap.position.z - actorZ);
            if (dx < 1.05 && dz < 0.85 && actorY < 1.1) {
              hearts = Math.max(0, hearts - 1);
              combo = 0;
              invulnTimer = 1.25;
              currentExpression = 'surprised';
              gameSynth.play('trap');
              if (hearts <= 0) {
                trapped = true;
              }
            }
          }
        }

        rig.root.position.set(actorX, actorY, actorZ);
        rig.root.rotation.y = Math.PI;
        rig.shieldRing.visible = invulnTimer > 0 || hearts > 1;
        const lean = THREE.MathUtils.clamp((prevX - actorX) * 10, -1, 1);

        currentAnimState = victory || celebrateTimer > 0
          ? 'celebrate'
          : waveTimer > 0
            ? 'wave'
            : actorY > 0.08
              ? 'jump'
              : landingPulse > 0.25
                ? 'land'
                : isCrouching
                  ? 'crouch'
                  : climbTimer > 0
                    ? 'climb'
                    : pickupPulse > 0.25
                      ? 'pickup'
                      : Math.abs(lean) > 0.3
                        ? 'turn'
                        : activeRun && (isSprinting || advDistance > 120)
                          ? 'sprint'
                          : activeRun
                            ? 'run'
                            : 'idle';

        if (!victory && invulnTimer <= 0 && combo === 0 && activeRun) {
          currentExpression = 'focused';
        }

        animateCharacterRig(
          rig,
          elapsed,
          activeRun ? (isSprinting ? 1.5 : 1.15) : 0,
          actorY > 0.08,
          lean,
          curSave.reducedMotion,
          {
            landingPulse,
            interactPulse,
            animState: currentAnimState,
            expression: currentExpression,
            lipSyncWeight: characterVoice.getLipSyncWeight(),
            dt,
          }
        );

        const camDist = curSave.cameraMode === 'wide' ? 10.5 : curSave.cameraMode === 'cinematic' ? 6.8 : 7.8;
        const camH = curSave.cameraMode === 'wide' ? 5.6 : curSave.cameraMode === 'cinematic' ? 3.5 : 4.2;
        _camTarget.set(actorX * 0.55, camH + actorY * 0.35, camDist);
        _camLook.set(actorX * 0.35, 1.4, -10);
        camera.position.lerp(_camTarget, 1 - Math.exp(-8 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, activeRun ? speed * 3.2 : 0);
      }

      // 2. EXPLORATION WORLD (Noor Valley + 6 Relics + 4 Elders + 5 Main Cast Companions)
      else if (activeMode === 'openworld' && openData && rig) {
        let inX = 0;
        let inZ = 0;
        if (!pausedRef.current && !victory) {
          inX =
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
            vIn.moveX;
          inZ =
            (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) -
            (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) +
            vIn.moveY;
        }
        const len = Math.hypot(inX, inZ);
        if (len > 1) {
          inX /= len;
          inZ /= len;
        }
        const postureMult = isCrouching ? 0.6 : isSprinting ? 1.38 : 1.0;
        const moveSpd = 9.2 * speedMult * postureMult;
        actorX = THREE.MathUtils.clamp(actorX + inX * moveSpd * dt, -52, 52);
        actorZ = THREE.MathUtils.clamp(actorZ + inZ * moveSpd * dt, -42, 48);

        if (actorY > 0 || actorVelY > 0) {
          actorY += actorVelY * dt;
          actorVelY -= 25 * dt;
          if (actorY <= 0) {
            actorY = 0;
            actorVelY = 0;
            landingPulse = 1;
          }
        }
        let yawDelta = 0;
        if (len > 0.05) {
          const targetYaw = Math.atan2(inX, inZ);
          let diff = targetYaw - actorYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          yawDelta = diff;
          actorYaw += diff * Math.min(1, dt * 10);
        }

        currentAnimState = waveTimer > 0
          ? 'wave'
          : actorY > 0.08
            ? 'jump'
            : landingPulse > 0.25
              ? 'land'
              : isCrouching
                ? 'crouch'
                : pickupPulse > 0.25
                  ? 'pickup'
                  : interactPulse > 0.25
                    ? 'interact'
                    : len > 0.1
                      ? isSprinting
                        ? 'sprint'
                        : len > 0.72
                          ? 'run'
                          : 'walk'
                      : 'idle';

        rig.root.position.set(actorX, actorY, actorZ);
        rig.root.rotation.y = actorYaw;
        animateCharacterRig(
          rig,
          elapsed,
          len > 0.08 ? Math.min(1.5, len * (isSprinting ? 1.45 : 1)) : 0,
          actorY > 0.08,
          THREE.MathUtils.clamp(yawDelta, -1, 1),
          curSave.reducedMotion,
          {
            landingPulse,
            interactPulse,
            animState: currentAnimState,
            expression: currentExpression,
            lipSyncWeight: characterVoice.getLipSyncWeight(),
            dt,
          }
        );

        for (const rItem of openData.relics) {
          if (!collectedRelicIds.has(rItem.id)) {
            rItem.group.rotation.y += dt * 1.8;
            if (Math.hypot(rItem.group.position.x - actorX, rItem.group.position.z - actorZ) < magnetRadius + 0.65) {
              collectedRelicIds.add(rItem.id);
              rItem.group.visible = false;
              sessionScore += 45;
              pickupPulse = 1;
              interactPulse = 1;
              currentExpression = 'happy';
              gameSynth.play('collect');
              callbacksRef.current.onCollectPoints(45, 'relic');
              callbacksRef.current.onCollectRelicId(rItem.id);
              activePrompt.bn = `জ্ঞান-রিলিক সংগৃহীত (${collectedRelicIds.size}/6)!`;
              activePrompt.en = `Knowledge Relic Recovered (${collectedRelicIds.size}/6)!`;
            }
          }
        }

        let nearNpcId = '';
        for (const n of openData.npcGroups) {
          n.ring.rotation.z = elapsed * 0.8;
          const d = Math.hypot(n.group.position.x - actorX, n.group.position.z - actorZ);
          if (d < 3.4) {
            nearNpcId = n.id;
            const npcInfo = OASIS_NPCS.find((x) => x.id === n.id);
            if (npcInfo) {
              activePrompt.bn = `${npcInfo.nameBn} (${npcInfo.titleBn}): “${npcInfo.dialogueBn}”`;
              activePrompt.en = `${npcInfo.nameEn} (${npcInfo.titleEn}): "${npcInfo.dialogueEn}"`;
            }
            if (lastNearestNpc !== n.id) {
              interactPulse = 1;
              currentExpression = 'thoughtful';
              callbacksRef.current.onMeetNpc(n.id);
              gameSynth.play('puzzle');
            }
            break;
          }
        }
        lastNearestNpc = nearNpcId;

        // 5 Main Cast Companions in Noor Valley
        let nearAllyId = '';
        openData.allyGroups.forEach((ally, idx) => {
          ally.ring.rotation.z = -elapsed * 0.9;
          const d = Math.hypot(ally.rig.root.position.x - actorX, ally.rig.root.position.z - actorZ);
          const isNear = d < 3.8;
          if (isNear && !nearNpcId) {
            nearAllyId = ally.id;
            const story = CHARACTER_STORIES[ally.id];
            activePrompt.bn = story.companionReplyBn;
            activePrompt.en = story.companionReplyEn;
            // Face the player kindly when nearby
            const toPlayer = Math.atan2(
              actorX - ally.rig.root.position.x,
              actorZ - ally.rig.root.position.z
            );
            ally.rig.root.rotation.y = THREE.MathUtils.lerp(ally.rig.root.rotation.y, toPlayer, 0.12);

            if (lastNearestAlly !== ally.id) {
              interactPulse = 1;
              waveTimer = 1.4;
              currentExpression = 'friendly';
              const allyProf = QS_CHARACTERS.find((c) => c.id === ally.id);
              if (allyProf) {
                characterVoice.speak(
                  allyProf,
                  curSave.language === 'bn' ? story.greetingBn : story.greetingEn,
                  {
                    enabled: curSave.voiceEnabled,
                    volume: curSave.voiceVolume,
                    lang: curSave.language,
                  }
                );
              }
              callbacksRef.current.onMeetAlly(ally.id);
              gameSynth.play('puzzle');
            }
          }
          animateCharacterRig(
            ally.rig,
            elapsed + idx * 0.9,
            0,
            false,
            0,
            curSave.reducedMotion,
            {
              animState: isNear ? 'wave' : 'idle',
              expression: isNear ? 'happy' : 'friendly',
              lipSyncWeight: isNear ? characterVoice.getLipSyncWeight() : 0,
              dt,
            }
          );
        });
        lastNearestAlly = nearAllyId;

        if (
          !nearNpcId &&
          !nearAllyId &&
          collectedRelicIds.size === 6 &&
          saveRef.current.npcMet.length >= 4 &&
          !victory
        ) {
          victory = true;
          celebrateTimer = 4;
          gameSynth.play('win');
        }

        const cDist = curSave.cameraMode === 'wide' ? 14 : 9.6;
        const cHeight = curSave.cameraMode === 'wide' ? 8.5 : 5.4;
        _camTarget.set(actorX, cHeight, actorZ + cDist);
        _camLook.set(actorX, 1.4, actorZ - 2);
        camera.position.lerp(_camTarget, 1 - Math.exp(-6.5 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, len * 18 * postureMult);
      }

      // 3. RACING WORLD (with 3 AI Hover-Glider Rivals)
      else if (activeMode === 'racing' && raceData && glider) {
        if (!victory && !pausedRef.current) {
          raceLapTime += dt;
          const accel =
            (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
            (keys['KeyS'] || keys['ArrowDown'] ? 0.8 : 0) +
            (vIn.moveY < -0.2 ? 1 : vIn.moveY > 0.2 ? -0.6 : 0);
          const steer =
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
            vIn.moveX;

          if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
          const maxAngSpeed = 0.78 * speedMult * (boostTimer > 0 ? 1.52 : 1.0);
          if (accel > 0) {
            raceAngularSpeed = THREE.MathUtils.damp(raceAngularSpeed, maxAngSpeed, 2.5, dt);
          } else if (accel < 0) {
            raceAngularSpeed = THREE.MathUtils.damp(raceAngularSpeed, 0.14, 4.5, dt);
          } else {
            raceAngularSpeed = THREE.MathUtils.damp(raceAngularSpeed, 0.36 * speedMult, 1.6, dt);
          }

          raceAngle += raceAngularSpeed * dt;
          raceRadiusOffset = THREE.MathUtils.clamp(
            raceRadiusOffset + steer * 9.5 * dt,
            -(raceData.trackHalfWidth - 1.2),
            raceData.trackHalfWidth - 1.2
          );

          const r = raceData.trackRadius + raceRadiusOffset;
          const gx = Math.cos(raceAngle) * r;
          const gz = Math.sin(raceAngle) * r;
          glider.position.set(gx, 0.25 + Math.sin(elapsed * 6) * 0.05, gz);
          glider.rotation.y = -raceAngle;
          glider.rotation.z = -steer * 0.24;

          // Update AI Rivals
          let aheadCount = 0;
          const playerTotalProg = (raceLap - 1) * Math.PI * 2 + (raceAngle % (Math.PI * 2));
          for (const rival of raceData.rivals) {
            rival.angle += rival.baseAngularSpeed * dt;
            const rr = raceData.trackRadius + rival.radiusOffset;
            rival.mesh.position.set(
              Math.cos(rival.angle) * rr,
              0.28 + Math.sin(elapsed * 5 + rival.angle) * 0.05,
              Math.sin(rival.angle) * rr
            );
            rival.mesh.rotation.y = -rival.angle;
            if (rival.angle > playerTotalProg) aheadCount++;
          }
          raceRank = 1 + aheadCount;

          for (const pad of raceData.boostPads) {
            if (Math.hypot(pad.x - gx, pad.z - gz) < 3.4 && boostTimer <= 0.1) {
              // Zayn's specialty + character boostBonusSec extends nitro pad boost duration
              boostTimer = 1.9 + charProf.boostBonusSec;
              sessionScore += 25;
              gameSynth.play('boost');
              callbacksRef.current.onCollectPoints(25, 'orb');
            }
          }

          const nextCp = (raceCheckpointIdx + 1) % raceData.checkpoints.length;
          const cp = raceData.checkpoints[nextCp];
          if (Math.hypot(cp.x - gx, cp.z - gz) < 7.2) {
            raceCheckpointIdx = nextCp;
            if (nextCp === 0) {
              if (raceLap >= totalLaps) {
                victory = true;
                const rankBonus = raceRank === 1 ? 220 : raceRank === 2 ? 190 : 160;
                sessionScore += rankBonus;
                gameSynth.play('win');
                callbacksRef.current.onCollectPoints(rankBonus, 'race');
                callbacksRef.current.onRaceFinish(raceLapTime);
              } else {
                raceLap++;
                gameSynth.play('collect');
              }
            }
          }

          const targetFov = boostTimer > 0 ? 74 : 60 + (raceAngularSpeed / 0.85) * 8;
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, dt);
          camera.updateProjectionMatrix();

          const backAngle = raceAngle - 0.18;
          const camR = r + 1.5;
          _camTarget.set(Math.cos(backAngle) * camR, 4.1, Math.sin(backAngle) * camR);
          const lookAngle = raceAngle + 0.12;
          _camLook.set(Math.cos(lookAngle) * r, 1.1, Math.sin(lookAngle) * r);
          camera.position.lerp(_camTarget, 1 - Math.exp(-9 * rawDt));
          camera.lookAt(_camLook);
        }
        emitHud(wallElapsed, pausedRef.current ? 0 : raceAngularSpeed * 220);
      }

      // 4. PUZZLE WORLD (Aira's puzzleBonusSec gives clearer crystal reveal timing)
      else if (activeMode === 'puzzle' && puzzleData && rig) {
        const slotDur = 0.78 + charProf.puzzleBonusSec;
        if (puzzleShowing && !pausedRef.current) {
          puzzleRevealTimer += dt;
          const slot = Math.floor(puzzleRevealTimer / slotDur);
          for (const p of puzzleData.pillars) {
            const mat = p.crystal.material as THREE.MeshStandardMaterial;
            mat.emissiveIntensity = 0.25;
            p.crystal.position.y = 2.35 + Math.sin(elapsed * 2 + p.index) * 0.12;
            p.crystal.rotation.y += dt * 1.1;
          }
          if (slot < puzzleSequence.length) {
            const activePillar = puzzleSequence[slot];
            const subPhase = (puzzleRevealTimer % slotDur) / slotDur;
            if (subPhase < 0.68) {
              const p = puzzleData.pillars[activePillar];
              (p.crystal.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.65;
              p.crystal.scale.setScalar(1.18);
            } else {
              for (const p of puzzleData.pillars) p.crystal.scale.setScalar(1);
            }
          } else {
            puzzleShowing = false;
            for (const p of puzzleData.pillars) p.crystal.scale.setScalar(1);
            activePrompt.bn = `এবার একই ক্রমে ${puzzleSequence.length}টি স্তম্ভে ক্লিক করুন!`;
            activePrompt.en = `Now click or tap 1–4 for the ${puzzleSequence.length} pillars in order!`;
          }
        } else {
          for (const p of puzzleData.pillars) {
            p.crystal.position.y = 2.35 + Math.sin(elapsed * 2 + p.index) * 0.12;
            p.crystal.rotation.y += dt * 1.1;
          }
        }

        const pMat = puzzleData.portalCore.material as THREE.MeshStandardMaterial;
        pMat.emissiveIntensity = victory ? 1.7 : 0.45;

        currentAnimState = victory
          ? 'celebrate'
          : waveTimer > 0
            ? 'wave'
            : interactPulse > 0.25
              ? 'interact'
              : puzzleShowing
                ? 'idle'
                : 'interact';
        rig.root.position.set(0, 0, 7);
        rig.root.rotation.y = Math.PI;
        animateCharacterRig(rig, elapsed, 0, false, 0, curSave.reducedMotion, {
          interactPulse,
          animState: currentAnimState,
          expression: victory ? 'happy' : puzzleShowing ? 'curious' : 'thoughtful',
          lipSyncWeight: characterVoice.getLipSyncWeight(),
          dt,
        });

        _camTarget.set(
          Math.sin(eduAzimuth) * 14.5,
          6.2 + eduElevation * 4,
          Math.cos(eduAzimuth) * 14.5
        );
        _camLook.set(0, 1.8, -1.5);
        camera.position.lerp(_camTarget, 1 - Math.exp(-6 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, 0);
      }

      // 5. CREATIVE SANDBOX WORLD
      else if (activeMode === 'creative' && creativeData && rig) {
        let inX = 0;
        let inZ = 0;
        if (!pausedRef.current) {
          inX =
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
            vIn.moveX;
          inZ =
            (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) -
            (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) +
            vIn.moveY;
        }
        const len = Math.hypot(inX, inZ);
        if (len > 1) {
          inX /= len;
          inZ /= len;
        }
        const spd = 8.6 * speedMult;
        actorX = THREE.MathUtils.clamp(actorX + inX * spd * dt, -38, 38);
        actorZ = THREE.MathUtils.clamp(actorZ + inZ * spd * dt, -38, 38);

        if (actorY > 0 || actorVelY > 0) {
          actorY += actorVelY * dt;
          actorVelY -= 25 * dt;
          if (actorY <= 0) {
            actorY = 0;
            actorVelY = 0;
            landingPulse = 1;
          }
        }
        if (len > 0.05) {
          const targetYaw = Math.atan2(inX, inZ);
          let diff = targetYaw - actorYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          actorYaw += diff * Math.min(1, dt * 10);
        }

        currentAnimState = waveTimer > 0
          ? 'wave'
          : actorY > 0.08
            ? 'jump'
            : landingPulse > 0.25
              ? 'land'
              : isCrouching
                ? 'crouch'
                : interactPulse > 0.25
                  ? 'interact'
                  : len > 0.1
                    ? isSprinting
                      ? 'sprint'
                      : len > 0.72
                        ? 'run'
                        : 'walk'
                    : 'idle';

        rig.root.position.set(actorX, actorY, actorZ);
        rig.root.rotation.y = actorYaw;
        animateCharacterRig(
          rig,
          elapsed,
          len > 0.08 ? Math.min(1.5, len * (isSprinting ? 1.45 : 1)) : 0,
          actorY > 0.08,
          0,
          curSave.reducedMotion,
          {
            landingPulse,
            interactPulse,
            animState: currentAnimState,
            expression: interactPulse > 0.2 ? 'happy' : 'friendly',
            lipSyncWeight: characterVoice.getLipSyncWeight(),
            dt,
          }
        );

        creativeData.cursorGroup.position.set(
          actorX + Math.sin(actorYaw) * 3.4,
          0.05,
          actorZ + Math.cos(actorYaw) * 3.4
        );
        creativeData.cursorGroup.rotation.y = creativeToolRef.current.rotation;
        creativeData.cursorGroup.scale.setScalar(creativeToolRef.current.scale);
        creativeData.cursorRing.rotation.z = elapsed * 1.1;

        const cDist = curSave.cameraMode === 'wide' ? 15 : 10.5;
        const cHeight = curSave.cameraMode === 'wide' ? 9.5 : 6.0;
        _camTarget.set(actorX, cHeight, actorZ + cDist);
        _camLook.set(actorX, 1.2, actorZ - 1.5);
        camera.position.lerp(_camTarget, 1 - Math.exp(-6.5 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, len * 16);
      }

      // 6. EDUCATIONAL DISCOVERY WORLD
      else if (activeMode === 'education' && eduData) {
        let focusX = 0;
        let focusY = 1.4;
        let focusZ = 0;
        for (const body of eduData.bodies) {
          if (body.orbitRadius > 0) {
            const ang = elapsed * body.orbitSpeed;
            body.mesh.position.set(
              Math.cos(ang) * body.orbitRadius,
              1.6,
              Math.sin(ang) * body.orbitRadius
            );
          }
          body.mesh.rotation.y += dt * 0.45;
          if (focusedCosmosRef.current === body.id) {
            focusX = body.mesh.position.x;
            focusY = body.mesh.position.y;
            focusZ = body.mesh.position.z;
          }
        }
        if (!isDragging && !curSave.reducedMotion && !pausedRef.current) {
          eduAzimuth += dt * 0.08;
        }
        const effectiveDist = focusedCosmosRef.current ? Math.min(14, eduDistance * 0.45) : eduDistance;
        _camTarget.set(
          focusX + Math.cos(eduElevation) * Math.sin(eduAzimuth) * effectiveDist,
          focusY + Math.sin(eduElevation) * effectiveDist + 1.5,
          focusZ + Math.cos(eduElevation) * Math.cos(eduAzimuth) * effectiveDist
        );
        _camLook.set(focusX, focusY, focusZ);
        camera.position.lerp(_camTarget, 1 - Math.exp(-5.5 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, 0);
      }

      // 7. MULTIPLAYER HUB (Local Co-Op Staging)
      else if (activeMode === 'multiplayer' && mpData && rig) {
        for (const b of mpData.beacons) {
          b.rotation.y += dt * 1.4;
          b.position.y = 2.2 + Math.sin(elapsed * 2 + b.position.x) * 0.16;
        }
        const showCompanion = companionRef.current;
        currentAnimState =
          waveTimer > 0
            ? 'wave'
            : showCompanion && interactPulse > 0.25
              ? 'celebrate'
              : 'idle';
        rig.root.position.set(showCompanion ? -1.4 : 0, 0, 2);
        rig.root.rotation.y = Math.sin(elapsed * 0.4) * 0.25;
        animateCharacterRig(rig, elapsed, 0, false, 0, curSave.reducedMotion, {
          interactPulse: showCompanion ? 0.55 : 0,
          animState: currentAnimState,
          expression: 'friendly',
          lipSyncWeight: characterVoice.getLipSyncWeight(),
          dt,
        });

        mpData.companionRig.root.visible = showCompanion;
        if (showCompanion) {
          mpData.companionRig.root.position.set(1.6, 0, 2);
          mpData.companionRig.root.rotation.y = -0.35 + Math.cos(elapsed * 0.5) * 0.15;
          animateCharacterRig(mpData.companionRig, elapsed + 1.2, 0, false, 0, curSave.reducedMotion, {
            interactPulse: 0.45,
            animState: 'wave',
            expression: 'happy',
            dt,
          });
        }

        _camTarget.set(
          Math.sin(eduAzimuth) * 12,
          4.8 + eduElevation * 3,
          Math.cos(eduAzimuth) * 12
        );
        _camLook.set(0, 1.4, 0);
        camera.position.lerp(_camTarget, 1 - Math.exp(-6 * rawDt));
        camera.lookAt(_camLook);
        emitHud(wallElapsed, 0);
      }

      if (wallElapsed - lastHudEmit > 0.2) {
        emitHud(wallElapsed, 0);
      }

      renderer.render(scene, camera);

      if (!firstFrameSignaled) {
        firstFrameSignaled = true;
        setSceneReady(true);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const scheduleLoop = () => {
      if (disposed || backgroundPaused) return;
      frameId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        backgroundPaused = true;
        setIsPausedBg(true);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        gameSynth.setBackgroundPaused(true);
      } else {
        backgroundPaused = false;
        setIsPausedBg(false);
        lastTickMs = performance.now();
        gameSynth.setBackgroundPaused(false);
        scheduleLoop();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    scheduleLoop();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObjectTree(scene);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [recoverAttempt]);

  useEffect(() => {
    sceneControlRef.current?.rebuildWorld(mode, false);
  }, [mode, restartNonce]);

  useEffect(() => {
    if (resumeFromSavedRunNonce > 0) {
      sceneControlRef.current?.rebuildWorld('adventure', true);
    }
  }, [resumeFromSavedRunNonce]);

  useEffect(() => {
    sceneControlRef.current?.rebuildAvatar();
    if (modeRef.current === 'openworld' || modeRef.current === 'multiplayer') {
      sceneControlRef.current?.rebuildWorld(modeRef.current, false);
    }
  }, [
    save.selectedCharacter,
    save.selectedOutfit,
    save.selectedAccessory,
    save.customization,
    save.graphics,
  ]);

  useEffect(() => {
    sceneControlRef.current?.applyGraphics(save.graphics);
  }, [save.graphics]);

  useEffect(() => {
    if (mode === 'creative') {
      sceneControlRef.current?.syncCreative(save.creativeStructures);
    }
  }, [mode, save.creativeStructures]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#06162D] p-8 text-center text-white">
        <div className="max-w-md space-y-4 rounded-2xl border border-cyan-500/30 bg-[#0A2040] p-6">
          <h3 className="text-lg font-bold">
            {save.language === 'bn' ? '৩ডি গ্রাফিক্স রিসেট প্রয়োজন' : '3D Graphics Context Interrupted'}
          </h3>
          <p className="text-sm text-cyan-100/80">
            {save.language === 'bn'
              ? 'ডিভাইস মেমরি সাশ্রয়ের কারণে WebGL রেন্ডারিং সাময়িক বন্ধ হয়েছে। নিচের বাটনে চাপ দিয়ে পুনরায় চালু করুন।'
              : 'WebGL 3D rendering was paused by the device GPU driver. Tap below to reinitialize cleanly.'}
          </p>
          <button
            type="button"
            onClick={() => setRecoverAttempt((n) => n + 1)}
            className="cursor-pointer rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-cyan-500"
          >
            {save.language === 'bn' ? '৩ডি সিন পুনরায় চালু করুন' : 'Retry 3D Renderer'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none touch-none">
      <div ref={mountRef} className="h-full w-full" />
      {(!sceneReady || isPausedBg) && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#06162D]/90 text-center">
          <div className="rounded-2xl border border-cyan-400/30 bg-[#0A1F40] px-6 py-4 text-sm font-bold text-cyan-100 shadow-xl">
            {isPausedBg
              ? save.language === 'bn'
                ? 'ব্যাকগ্রাউন্ডে বিরতি — ফিরে এলে ৩ডি সিন চালু হবে'
                : 'Paused in background — resuming automatically'
              : save.language === 'bn'
                ? '৩ডি ওয়ার্ল্ড প্রস্তুত হচ্ছে...'
                : 'Initializing 3D World...'}
          </div>
        </div>
      )}
    </div>
  );
};
