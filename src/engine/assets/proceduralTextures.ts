import * as THREE from 'three';

export interface ProceduralTexturePair {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D Canvas context unavailable for procedural textures.');
  }
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createStoneMasonryTextures(
  repeatX = 6,
  repeatY = 6,
  anisotropy = 4,
): ProceduralTexturePair {
  const size = 512;
  const rand = seededRandom(1042);
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#6c6659';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = 88 + Math.floor(rand() * 34);
      const moss = rand() > 0.65;
      aCtx.fillStyle = moss
        ? `rgb(${shade - 18}, ${shade + 2}, ${shade - 22})`
        : `rgb(${shade + 8}, ${shade + 3}, ${shade - 8})`;
      aCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const roughVal = 175 + Math.floor(rand() * 65);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
  }

  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 3;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(20,18,14,0.16)' : 'rgba(220,210,185,0.1)';
    aCtx.fillRect(x, y, w, w);
  }

  const map = configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy);
  const roughnessMap = configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy);
  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createWetAsphaltTextures(
  repeatX = 10,
  repeatY = 10,
  anisotropy = 4,
): ProceduralTexturePair {
  const size = 512;
  const rand = seededRandom(2099);
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#1b1e24';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#9e9e9e';
  rCtx.fillRect(0, 0, size, size);

  // Subtle puddle patches (darker albedo, smoother low-roughness values)
  for (let p = 0; p < 16; p++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 28 + rand() * 72;
    const gradA = aCtx.createRadialGradient(px, py, 4, px, py, rad);
    gradA.addColorStop(0, 'rgba(10,13,18,0.65)');
    gradA.addColorStop(1, 'rgba(10,13,18,0)');
    aCtx.fillStyle = gradA;
    aCtx.beginPath();
    aCtx.arc(px, py, rad, 0, Math.PI * 2);
    aCtx.fill();

    const gradR = rCtx.createRadialGradient(px, py, 4, px, py, rad);
    gradR.addColorStop(0, 'rgba(22,22,22,0.95)');
    gradR.addColorStop(1, 'rgba(140,140,140,0)');
    rCtx.fillStyle = gradR;
    rCtx.beginPath();
    rCtx.arc(px, py, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine mineral grain
  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.22)';
    aCtx.fillRect(x, y, 1.5, 1.5);
  }

  const map = configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy);
  const roughnessMap = configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy);
  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createForestFloorTextures(
  repeatX = 12,
  repeatY = 12,
  anisotropy = 4,
): ProceduralTexturePair {
  const size = 512;
  const rand = seededRandom(3317);
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#2b3526';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 22;
    const g = 46 + Math.floor(rand() * 35);
    aCtx.fillStyle = `rgba(${32 + Math.floor(rand() * 24)}, ${g}, ${26 + Math.floor(rand() * 18)}, 0.45)`;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  for (let i = 0; i < 3500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.35 ? 'rgba(92,76,52,0.25)' : 'rgba(116,145,86,0.22)';
    aCtx.fillRect(x, y, 2, 5);
  }

  const map = configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy);
  const roughnessMap = configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy);
  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createExoplanetBasaltTextures(
  repeatX = 10,
  repeatY = 10,
  anisotropy = 4,
): ProceduralTexturePair {
  const size = 512;
  const rand = seededRandom(4812);
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#5e4637';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 480; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 14 + rand() * 48;
    const h = 4 + rand() * 14;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(48,37,33,0.42)' : 'rgba(148,108,76,0.28)';
    aCtx.fillRect(x, y, w, h);
  }

  for (let i = 0; i < 5000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(28,22,20,0.35)' : 'rgba(205,165,125,0.14)';
    aCtx.fillRect(x, y, 2, 2);
  }

  const map = configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy);
  const roughnessMap = configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy);
  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createManorTimberTextures(
  repeatX = 6,
  repeatY = 6,
  anisotropy = 4,
): ProceduralTexturePair {
  const size = 512;
  const rand = seededRandom(5501);
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#33241b';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  const planks = 12;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = 38 + Math.floor(rand() * 20);
    aCtx.fillStyle = `rgb(${shade + 14}, ${shade + 3}, ${shade - 4})`;
    aCtx.fillRect(p * pw + 1, 0, pw - 2, size);

    const rough = 110 + Math.floor(rand() * 75);
    rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
    rCtx.fillRect(p * pw + 1, 0, pw - 2, size);

    for (let g = 0; g < 35; g++) {
      const gx = p * pw + rand() * pw;
      aCtx.fillStyle = 'rgba(18,12,8,0.22)';
      aCtx.fillRect(gx, 0, 1, size);
    }
  }

  const map = configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy);
  const roughnessMap = configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy);
  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createSoftParticleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
