import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  AccessoryId,
  CharacterAnimState,
  CharacterCustomization,
  CharacterExpression,
  CharacterId,
  GraphicsQuality,
  OutfitThemeId,
} from '../types';
import {
  getDefaultCustomizationForCharacter,
  QS_CHARACTERS,
  QS_OUTFITS,
} from '../storage/gameSave';
import { animateCharacterRig } from '../three/characterBuilder';
import { characterAssetPipeline } from '../three/characterAssetPipeline';
import { characterVoice } from '../audio/characterVoice';

interface QSCharacterPreviewProps {
  characterId: CharacterId;
  outfitId: OutfitThemeId;
  accessoryId: AccessoryId;
  customization?: CharacterCustomization;
  graphics?: GraphicsQuality;
  animState?: CharacterAnimState;
  expression?: CharacterExpression;
  interactiveControls?: boolean;
  reducedMotion: boolean;
  label?: string;
  className?: string;
}

export const QSCharacterPreview: React.FC<QSCharacterPreviewProps> = ({
  characterId,
  outfitId,
  accessoryId,
  customization,
  graphics = 'medium',
  animState = 'idle',
  expression = 'friendly',
  interactiveControls = false,
  reducedMotion,
  label,
  className = 'h-48 w-full',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const [loadingAsset, setLoadingAsset] = useState(true);

  const yawRef = useRef(0.28);
  const zoomRef = useRef(3.2);
  const animStateRef = useRef<CharacterAnimState>(animState);
  animStateRef.current = animState;
  const expressionRef = useRef<CharacterExpression>(expression);
  expressionRef.current = expression;

  const hero = QS_CHARACTERS.find((c) => c.id === characterId) ?? QS_CHARACTERS[0];
  const outfit = QS_OUTFITS.find((o) => o.id === outfitId) ?? QS_OUTFITS[0];
  const custom = customization ?? getDefaultCustomizationForCharacter(hero.id);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setLoadingAsset(true);

    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      isSoftwareGl = true;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setFallback(true);
      setLoadingAsset(false);
      return;
    }

    setFallback(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, graphics === 'high' ? 2 : 1.5)
    );

    const initW = container.clientWidth || 240;
    const initH = container.clientHeight || 220;
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 40);
    camera.position.set(0, 1.32, zoomRef.current);
    camera.lookAt(0, 1.02, 0);

    const hemi = new THREE.HemisphereLight(0xcbeafe, 0x0a1c38, 1.1);
    const key = new THREE.DirectionalLight(0xfff4e0, 1.85);
    key.position.set(2.4, 4.4, 3.6);
    const rim = new THREE.DirectionalLight(outfit.accent, 0.95);
    rim.position.set(-2.6, 2.2, -2.5);
    scene.add(hemi, key, rim);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.96, 0.14, 28),
      new THREE.MeshStandardMaterial({
        color: outfit.secondary,
        roughness: 0.35,
        metalness: 0.55,
      })
    );
    pedestal.position.y = -0.07;
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.024, 8, 32),
      new THREE.MeshStandardMaterial({
        color: outfit.accent,
        emissive: outfit.accent,
        emissiveIntensity: 0.95,
      })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = 0.01;
    scene.add(pedestalRing);

    const asset = characterAssetPipeline.buildCharacterLOD(
      hero,
      outfit,
      accessoryId,
      custom,
      graphics
    );
    scene.add(asset.lod);
    const rig = asset.rig;

    let disposed = false;
    let frameId = 0;
    let isDragging = false;
    let lastX = 0;
    let firstFrame = true;
    const startMs = performance.now();
    let prevMs = startMs;

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    observer?.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      if (!interactiveControls) return;
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      yawRef.current += dx * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (!interactiveControls) return;
      zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + e.deltaY * 0.0025, 2.0, 4.8);
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const renderFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevMs) * 0.001);
      prevMs = now;
      const t = (now - startMs) * 0.001;

      if (!interactiveControls && !reducedMotion) {
        yawRef.current = Math.sin(t * 0.55) * 0.42;
      }

      if (rig) {
        rig.root.rotation.y = yawRef.current;
        const st = animStateRef.current;
        const spd =
          st === 'sprint' ? 1.5 : st === 'run' ? 1.0 : st === 'walk' ? 0.5 : 0;
        animateCharacterRig(
          rig,
          t,
          spd,
          st === 'jump',
          0,
          reducedMotion,
          {
            animState: st,
            expression: expressionRef.current,
            lipSyncWeight: characterVoice.getLipSyncWeight(),
            dt,
          }
        );
      }

      camera.position.z = THREE.MathUtils.lerp(camera.position.z, zoomRef.current, 0.14);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        zoomRef.current < 2.6 ? 1.48 : 1.32,
        0.14
      );
      camera.lookAt(0, zoomRef.current < 2.6 ? 1.28 : 1.02, 0);

      asset.lod.update(camera);
      renderer.render(scene, camera);

      if (firstFrame) {
        firstFrame = false;
        setLoadingAsset(false);
      }

      if (!reducedMotion && !document.hidden) {
        if (isSoftwareGl) {
          frameId = window.setTimeout(renderFrame, 90);
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      } else if (!reducedMotion && !disposed) {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        prevMs = performance.now();
        frameId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      characterAssetPipeline.disposeObjectTree(scene);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [hero, outfit, accessoryId, custom, graphics, interactiveControls, reducedMotion]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-b from-[#081F44] to-[#041026] ${className}`}
    >
      {fallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
          <div
            className="h-14 w-14 rounded-full ring-2 ring-cyan-300/60"
            style={{ background: outfit.cssSwatch }}
          />
          <div className="mt-2 text-xs font-extrabold text-white">{hero.nameEn}</div>
          <div className="text-[11px] text-cyan-300">{outfit.labelEn}</div>
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`h-full w-full ${interactiveControls ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}
          aria-label={label ?? '3D Character Preview'}
        />
      )}

      {loadingAsset && !fallback && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#061838]/70 text-xs font-bold text-cyan-200">
          3D Rig Loading...
        </div>
      )}

      {interactiveControls && !fallback && (
        <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              yawRef.current -= Math.PI / 3;
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#041026]/85 text-cyan-200 hover:bg-blue-600 hover:text-white"
            aria-label="Rotate Left"
            title="Rotate Left"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              yawRef.current += Math.PI / 3;
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#041026]/85 text-cyan-200 hover:bg-blue-600 hover:text-white"
            aria-label="Rotate Right"
            title="Rotate Right"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              zoomRef.current = Math.max(2.0, zoomRef.current - 0.35);
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#041026]/85 text-cyan-200 hover:bg-blue-600 hover:text-white"
            aria-label="Zoom In"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              zoomRef.current = Math.min(4.8, zoomRef.current + 0.35);
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#041026]/85 text-cyan-200 hover:bg-blue-600 hover:text-white"
            aria-label="Zoom Out"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </div>
      )}

      {label && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-[#041026]/85 px-2.5 py-1 text-center text-[11px] font-bold text-cyan-200">
          {label}
        </div>
      )}
    </div>
  );
};
