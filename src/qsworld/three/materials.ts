import * as THREE from 'three';

export function createGeometricTileTexture(
  renderer: THREE.WebGLRenderer,
  bgHex = '#0D2646',
  lineHex = '#38BDF8',
  accentHex = '#10B981',
  repeatX = 12,
  repeatY = 12
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = lineHex;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;

    // 8-point Islamic geometric star lattice
    ctx.strokeRect(8, 8, 240, 240);
    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.strokeRect(-72, -72, 144, 144);
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(128, 128, 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createTrackTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B1D36';
    ctx.fillRect(0, 0, 256, 256);

    // Side rails in cyan and emerald
    ctx.fillStyle = '#06B6D4';
    ctx.fillRect(0, 0, 14, 256);
    ctx.fillRect(242, 0, 14, 256);

    ctx.fillStyle = '#10B981';
    ctx.fillRect(20, 0, 5, 256);
    ctx.fillRect(231, 0, 5, 256);

    // Dashed center guide lines
    ctx.fillStyle = 'rgba(165, 243, 252, 0.55)';
    for (let y = 16; y < 256; y += 64) {
      ctx.fillRect(124, y, 8, 34);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 36);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(3, 10, 24, 0.55)');
    grad.addColorStop(0.55, 'rgba(3, 10, 24, 0.25)');
    grad.addColorStop(1, 'rgba(3, 10, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface CharacterPBRMaps {
  skinBump: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  fabricRoughness: THREE.CanvasTexture;
  hairBump: THREE.CanvasTexture;
}

let cachedCharPBRMaps: CharacterPBRMaps | null = null;

export function getCharacterPBRMaps(): CharacterPBRMaps {
  if (cachedCharPBRMaps) return cachedCharPBRMaps;

  // 1. Subtle Human Skin Micro-Detail Bump Map
  const skinCanvas = document.createElement('canvas');
  skinCanvas.width = 128;
  skinCanvas.height = 128;
  const sCtx = skinCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#808080';
    sCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const n = ((x * 37 + y * 57) % 19) - 9;
        const v = 128 + n;
        sCtx.fillStyle = `rgb(${v},${v},${v})`;
        sCtx.fillRect(x, y, 2, 2);
      }
    }
  }
  const skinBump = new THREE.CanvasTexture(skinCanvas);
  skinBump.colorSpace = THREE.NoColorSpace;
  skinBump.wrapS = THREE.RepeatWrapping;
  skinBump.wrapT = THREE.RepeatWrapping;
  skinBump.repeat.set(3, 3);

  // 2. Woven Adventure Twill Fabric Bump & Roughness Maps
  const fabCanvas = document.createElement('canvas');
  fabCanvas.width = 128;
  fabCanvas.height = 128;
  const fCtx = fabCanvas.getContext('2d');
  if (fCtx) {
    fCtx.fillStyle = '#787878';
    fCtx.fillRect(0, 0, 128, 128);
    fCtx.fillStyle = '#909090';
    for (let y = 0; y < 128; y += 4) {
      for (let x = (y % 8 === 0 ? 0 : 2); x < 128; x += 4) {
        fCtx.fillRect(x, y, 2, 2);
      }
    }
    // Subtle fold crease bands
    fCtx.fillStyle = 'rgba(40,40,40,0.22)';
    for (let y = 12; y < 128; y += 28) {
      fCtx.fillRect(0, y, 128, 4);
    }
  }
  const fabricBump = new THREE.CanvasTexture(fabCanvas);
  fabricBump.colorSpace = THREE.NoColorSpace;
  fabricBump.wrapS = THREE.RepeatWrapping;
  fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(4, 4);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 128;
  roughCanvas.height = 128;
  const rCtx = roughCanvas.getContext('2d');
  if (rCtx) {
    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, 0, 128, 128);
    rCtx.fillStyle = '#9E9E9E';
    for (let y = 0; y < 128; y += 4) {
      rCtx.fillRect(0, y, 128, 1);
    }
  }
  const fabricRoughness = new THREE.CanvasTexture(roughCanvas);
  fabricRoughness.colorSpace = THREE.NoColorSpace;
  fabricRoughness.wrapS = THREE.RepeatWrapping;
  fabricRoughness.wrapT = THREE.RepeatWrapping;
  fabricRoughness.repeat.set(4, 4);

  // 3. Directional Hair Strand Bump Map
  const hairCanvas = document.createElement('canvas');
  hairCanvas.width = 128;
  hairCanvas.height = 128;
  const hCtx = hairCanvas.getContext('2d');
  if (hCtx) {
    hCtx.fillStyle = '#707070';
    hCtx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 2) {
      const shade = 100 + ((x * 29) % 55);
      hCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      hCtx.fillRect(x, 0, 1, 128);
    }
  }
  const hairBump = new THREE.CanvasTexture(hairCanvas);
  hairBump.colorSpace = THREE.NoColorSpace;
  hairBump.wrapS = THREE.RepeatWrapping;
  hairBump.wrapT = THREE.RepeatWrapping;
  hairBump.repeat.set(3, 2);

  cachedCharPBRMaps = { skinBump, fabricBump, fabricRoughness, hairBump };
  return cachedCharPBRMaps;
}
