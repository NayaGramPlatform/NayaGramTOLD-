import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AccessoryId, CharacterId, OutfitThemeId } from '../types';
import { QS_CHARACTERS, QS_OUTFITS } from '../storage/gameSave';
import { animateCharacterRig, buildCharacterRig } from '../three/characterBuilder';

interface QSCharacterPreviewProps {
  characterId: CharacterId;
  outfitId: OutfitThemeId;
  accessoryId: AccessoryId;
  reducedMotion: boolean;
  label?: string;
  className?: string;
}

export const QSCharacterPreview: React.FC<QSCharacterPreviewProps> = ({
  characterId,
  outfitId,
  accessoryId,
  reducedMotion,
  label,
  className = 'h-48 w-full',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  const hero = QS_CHARACTERS.find((c) => c.id === characterId) ?? QS_CHARACTERS[0];
  const outfit = QS_OUTFITS.find((o) => o.id === outfitId) ?? QS_OUTFITS[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setFallback(true);
      return;
    }

    setFallback(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const initW = container.clientWidth || 240;
    const initH = container.clientHeight || 192;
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

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 40);
    camera.position.set(0, 1.35, 3.65);
    camera.lookAt(0, 1.05, 0);

    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x0a1c38, 1.05);
    const key = new THREE.DirectionalLight(0xfff4e0, 1.75);
    key.position.set(2.5, 4.2, 3.2);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rim.position.set(-2.5, 2.2, -2.5);
    scene.add(hemi, key, rim);

    // Subtle pedestal disc
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.96, 0.14, 28),
      new THREE.MeshStandardMaterial({
        color: outfit.secondary,
        roughness: 0.35,
        metalness: 0.55,
      })
    );
    pedestal.position.y = -0.07;
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.025, 8, 32),
      new THREE.MeshStandardMaterial({
        color: outfit.accent,
        emissive: outfit.accent,
        emissiveIntensity: 0.9,
      })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = 0.01;
    scene.add(pedestalRing);

    const rig = buildCharacterRig(hero, outfit, accessoryId);
    scene.add(rig.root);

    let disposed = false;
    let frameId = 0;
    const startMs = performance.now();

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

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const renderFrame = () => {
      if (disposed) return;
      const t = (performance.now() - startMs) * 0.001;
      rig.root.rotation.y = reducedMotion ? 0.25 : Math.sin(t * 0.55) * 0.42;
      animateCharacterRig(rig, t, 0, false, 0, reducedMotion);
      renderer.render(scene, camera);

      if (!reducedMotion && !document.hidden) {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
      } else if (!reducedMotion && !disposed) {
        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hero, outfit, accessoryId, reducedMotion]);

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
        <div ref={mountRef} className="h-full w-full" aria-label={label ?? '3D Character Preview'} />
      )}
      {label && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-[#041026]/85 px-2.5 py-1 text-center text-[11px] font-bold text-cyan-200">
          {label}
        </div>
      )}
    </div>
  );
};
