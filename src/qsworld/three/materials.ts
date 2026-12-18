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
