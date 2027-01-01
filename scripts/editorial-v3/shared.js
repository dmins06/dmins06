export const PALETTE = {
  deepBurgundy: '#4A0D18',
  wineRed: '#821F2D',
  mutedRose: '#DAA493',
  ivory: '#F7EFE8',
  darkInk: '#180B10',
  warmPaper: '#F2E7DD',
  aluminum: '#D5CBC3',
  darkMetal: '#261A1E',
  brass: '#C9A17B',
  sageOk: '#6E9A7A',
};

export function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutCubic(t) {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeOutQuint(t) {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 5);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Generates a realistic studio softbox PMREM environment texture so metallic,
 * acrylic, leather, and paper surfaces pick up authentic editorial highlights.
 */
export function createStudioEnvironment(THREE, renderer, mode = 'dark') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const isDark = mode === 'dark';
  envScene.background = new THREE.Color(isDark ? 0x1a0b10 : 0xf4ebe3);

  const addPanel = (color, intensity, pos, rot, size) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead warm ivory softbox
  addPanel(0xfff5ec, isDark ? 2.6 : 2.2, [0, 8, 1], [Math.PI / 2, 0, 0], [14, 8]);
  // Key side softbox (warm rose-ivory)
  addPanel(0xf7dfd2, isDark ? 2.0 : 1.7, [9, 3.5, 5], [0, -Math.PI / 2.4, 0], [8, 6]);
  // Rim accent strip (wine/rose)
  addPanel(0xdaa493, isDark ? 1.5 : 0.9, [-9, 4, -4], [0, Math.PI / 3, 0], [6, 5]);
  // Subtle warm fill bounce from tabletop
  addPanel(isDark ? 0x4a0d18 : 0xe5d3c5, 0.8, [0, -6, 0], [-Math.PI / 2, 0, 0], [16, 16]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Adds three-point editorial studio lighting with crisp soft shadows.
 */
export function addStudioLights(THREE, scene, mode = 'dark') {
  const isDark = mode === 'dark';

  const hemi = new THREE.HemisphereLight(
    isDark ? 0xf7efe8 : 0xfff8f2,
    isDark ? 0x2b0810 : 0xd8c3b5,
    isDark ? 0.65 : 0.95
  );
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff3e8, isDark ? 2.1 : 1.85);
  key.position.set(5.5, 8.5, 6.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 26;
  const d = 6.5;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xdaa493, isDark ? 1.15 : 0.7);
  rim.position.set(-6.0, 5.2, -5.0);
  scene.add(rim);

  const fill = new THREE.PointLight(isDark ? 0x821f2d : 0xf7dfd4, isDark ? 1.2 : 0.55, 18);
  fill.position.set(-3.5, 2.5, 4.5);
  scene.add(fill);

  return { hemi, key, rim, fill };
}

/**
 * Procedural fine paper / linen / brushed-metal bump texture.
 */
export function createGrainTexture(THREE, type = 'paper', size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  // Deterministic PRNG for reproducible renders
  let seed = type === 'paper' ? 1337 : type === 'linen' ? 4242 : 9001;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 128;
      if (type === 'paper') {
        v = 118 + Math.floor(rand() * 20);
      } else if (type === 'linen') {
        const weave = ((x % 4 < 2) ^ (y % 4 < 2)) ? 14 : -14;
        v = 128 + weave + Math.floor((rand() - 0.5) * 16);
      } else if (type === 'brushed') {
        const streak = Math.sin(y * 0.9) * 8 + (rand() - 0.5) * 18;
        v = 128 + Math.floor(streak);
      }
      const idx = (y * size + x) * 4;
      d[idx] = d[idx + 1] = d[idx + 2] = Math.max(0, Math.min(255, v));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Helper to create a rounded rectangle Shape for extruded 3D parts (laptops, books, cards, enclosures).
 */
export function roundedRectShape(THREE, w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function createRoundedBox(THREE, w, h, d, radius, material, bevel = 0.015) {
  const shape = roundedRectShape(THREE, w - bevel * 2, d - bevel * 2, Math.max(0.005, radius - bevel));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a clean studio backdrop plane with subtle radial gradient texture.
 */
export function createStudioBackdrop(THREE, innerHex, outerHex) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(660, 220, 40, 620, 250, 640);
  g.addColorStop(0, innerHex);
  g.addColorStop(1, outerHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle architectural studio grid (very faint)
  ctx.strokeStyle = innerHex === '#F7EFE8' || innerHex === '#F5ECE4' || innerHex === '#F4ECE5'
    ? 'rgba(74, 13, 24, 0.032)'
    : 'rgba(218, 164, 147, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
