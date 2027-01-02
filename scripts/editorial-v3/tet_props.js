import { createGrainTexture, createRoundedBox } from './shared.js';

/**
 * Shared Tet seasonal 3D props for DIMINN Editorial V3 scenes:
 * - Premium Bao Li Xi (Vietnamese red envelope with antique gold accents)
 * - Graceful Hoa Mai (yellow apricot blossom) branches with subtle seamless sway
 * - Delicate floating golden mai petals with seamless periodic drift
 */

export const TET_PALETTE = {
  redPrimary: 0xb61b24,
  redDeep: 0x8f121a,
  redHex: '#B61B24',
  redDeepHex: '#8C131B',
  goldBright: 0xebca6e,
  goldAntique: 0xd4a84f,
  goldHex: '#E8C568',
  goldMutedHex: '#CFA148',
  maiYellow: 0xf4c430,
  maiYellowLight: 0xffd859,
  maiCenter: 0xd4831a,
  branchWood: 0x3b241d,
  budGreen: 0x6f7c46,
};

function createLiXiTopTexture(THREE, variant = 0) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 420;
  const ctx = c.getContext('2d');

  // Rich lacquer Tet red paper gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 420);
  grad.addColorStop(0, '#C21F28');
  grad.addColorStop(0.55, '#AD1720');
  grad.addColorStop(1, '#92121A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 420);

  // Subtle fine horizontal silk-paper sheen lines
  ctx.strokeStyle = 'rgba(255, 224, 150, 0.045)';
  ctx.lineWidth = 1;
  for (let y = 6; y < 420; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Outer antique gold hairline border
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 224, 388);

  // Inner delicate gold border
  ctx.strokeStyle = 'rgba(232, 197, 104, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(24, 24, 208, 372);

  // Corner geometric Tet fret accents
  const drawCorner = (x, y, sx, sy) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = '#E8C568';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(6, 12);
    ctx.lineTo(6, 6);
    ctx.lineTo(12, 6);
    ctx.stroke();
    ctx.restore();
  };
  drawCorner(30, 30, 1, 1);
  drawCorner(226, 30, -1, 1);
  drawCorner(30, 390, 1, -1);
  drawCorner(226, 390, -1, -1);

  // Top curved envelope flap contour
  ctx.beginPath();
  ctx.moveTo(16, 86);
  ctx.quadraticCurveTo(128, 134, 240, 86);
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Subtle shadow under flap
  ctx.beginPath();
  ctx.moveTo(18, 89);
  ctx.quadraticCurveTo(128, 137, 238, 89);
  ctx.strokeStyle = 'rgba(40, 4, 8, 0.38)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Center antique gold medallion with minimalist 5-petal hoa mai emblem
  const cx = 128;
  const cy = 228;
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 197, 104, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.stroke();

  // 5-petal minimalist gold hoa mai inside medallion
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.fillStyle = '#E8C568';
    ctx.beginPath();
    ctx.ellipse(0, -15, 8.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#A81720';
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F7DF92';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle decorative horizontal gold rule near bottom
  if (variant === 0) {
    ctx.strokeStyle = 'rgba(232, 197, 104, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(82, 336);
    ctx.lineTo(174, 336);
    ctx.stroke();

    // Three tiny gold diamond dots
    [-16, 0, 16].forEach((dx) => {
      ctx.fillStyle = '#E8C568';
      ctx.beginPath();
      ctx.arc(128 + dx, 352, dx === 0 ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Creates a realistic 3D Vietnamese Bao Li Xi (red envelope) resting flat on Y=0.
 */
export function createBaoLiXi(THREE, { scale = 1.0, variant = 0 } = {}) {
  const group = new THREE.Group();
  const paper = createGrainTexture(THREE, 'paper');

  const w = 0.56 * scale;
  const h = 0.022 * scale;
  const d = 0.92 * scale;

  const sideMat = new THREE.MeshStandardMaterial({
    color: TET_PALETTE.redDeep,
    roughness: 0.62,
    metalness: 0.08,
  });
  const topTex = createLiXiTopTexture(THREE, variant);
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.52,
    metalness: 0.14,
    bumpMap: paper,
    bumpScale: 0.004,
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle gold seal disc on the flap tip
  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042 * scale, 0.042 * scale, 0.006 * scale, 20),
    new THREE.MeshStandardMaterial({
      color: TET_PALETTE.goldBright,
      metalness: 0.82,
      roughness: 0.24,
    })
  );
  seal.position.set(0, h + 0.002 * scale, -d * 0.24);
  seal.castShadow = true;
  group.add(seal);

  return group;
}

/**
 * Creates a single 3D 5-petal Hoa Mai blossom (Vietnamese yellow apricot flower).
 */
function createMaiFlower(THREE, { scale = 1.0, petalMat, centerMat, stamenMat } = {}) {
  const flower = new THREE.Group();

  // Slightly cupped ovate petal geometry
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(-0.045, 0.03, -0.068, 0.105, 0, 0.145);
  petalShape.bezierCurveTo(0.068, 0.105, 0.045, 0.03, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 10);

  for (let i = 0; i < 5; i++) {
    const pGroup = new THREE.Group();
    pGroup.rotation.y = (i * Math.PI * 2) / 5;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.x = -Math.PI / 2 + 0.28; // gentle natural cup
    petal.position.z = 0.012;
    petal.castShadow = true;
    pGroup.add(petal);
    flower.add(pGroup);
  }

  // Warm amber center disc
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), centerMat);
  center.scale.y = 0.55;
  center.position.y = 0.012;
  flower.add(center);

  // Delicate golden stamen dots
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = 0.036;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), stamenMat);
    tip.position.set(Math.cos(a) * r, 0.026, Math.sin(a) * r);
    flower.add(tip);
  }

  flower.scale.setScalar(scale);
  return flower;
}

/**
 * Creates a delicate unopened Hoa Mai bud (green calyx + yellow bud tip).
 */
function createMaiBud(THREE, { scale = 1.0, calyxMat, budMat } = {}) {
  const g = new THREE.Group();
  const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.045, 8), calyxMat);
  calyx.rotation.x = Math.PI;
  calyx.position.y = 0.02;
  g.add(calyx);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), budMat);
  tip.scale.set(0.85, 1.25, 0.85);
  tip.position.y = 0.048;
  g.add(tip);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Creates a graceful 3D Hoa Mai branch with twigs, blossoms, buds, and a seamless sway updater.
 */
export function createMaiBranch(
  THREE,
  {
    scale = 1.0,
    density = 'normal', // 'minimal' | 'normal' | 'rich'
    swayAmp = 0.032,
    phase = 0,
    darkMode = false,
  } = {}
) {
  const root = new THREE.Group();
  const swayGroup = new THREE.Group();
  root.add(swayGroup);

  const woodMat = new THREE.MeshStandardMaterial({
    color: darkMode ? 0x4a2e25 : 0x3b231c,
    roughness: 0.82,
    metalness: 0.05,
  });
  const petalMat = new THREE.MeshStandardMaterial({
    color: darkMode ? TET_PALETTE.maiYellow : 0xebb00c,
    emissive: new THREE.Color(darkMode ? 0xd89c14 : 0xc88408),
    emissiveIntensity: darkMode ? 0.22 : 0.08,
    roughness: 0.44,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const petalLightMat = new THREE.MeshStandardMaterial({
    color: darkMode ? TET_PALETTE.maiYellowLight : 0xf5be18,
    emissive: new THREE.Color(darkMode ? 0xe6ad22 : 0xd4920c),
    emissiveIntensity: darkMode ? 0.2 : 0.06,
    roughness: 0.42,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const centerMat = new THREE.MeshStandardMaterial({
    color: darkMode ? TET_PALETTE.maiCenter : 0xb85e0a,
    roughness: 0.55,
  });
  const stamenMat = new THREE.MeshStandardMaterial({
    color: 0xffdf73,
    emissive: new THREE.Color(0xc98a18),
    emissiveIntensity: 0.18,
    roughness: 0.35,
  });
  const calyxMat = new THREE.MeshStandardMaterial({
    color: TET_PALETTE.budGreen,
    roughness: 0.65,
  });

  // Main sweeping branch curve (origin at base 0,0,0 arching toward -X, -Y/upward)
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.48, -0.06, 0.12),
    new THREE.Vector3(-1.05, -0.22, 0.2),
    new THREE.Vector3(-1.62, -0.18, 0.14),
    new THREE.Vector3(-2.12, -0.06, 0.04),
  ]);
  const mainTube = new THREE.Mesh(
    new THREE.TubeGeometry(mainCurve, 28, 0.024, 8, false),
    woodMat
  );
  mainTube.castShadow = true;
  swayGroup.add(mainTube);

  // Secondary twig 1 (upper fork)
  const twig1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, -0.1, 0.14),
    new THREE.Vector3(-0.98, 0.14, 0.22),
    new THREE.Vector3(-1.42, 0.24, 0.18),
  ]);
  const twig1 = new THREE.Mesh(
    new THREE.TubeGeometry(twig1Curve, 16, 0.014, 6, false),
    woodMat
  );
  twig1.castShadow = true;
  swayGroup.add(twig1);

  // Secondary twig 2 (lower fork)
  const twig2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12, -0.22, 0.2),
    new THREE.Vector3(-1.44, -0.44, 0.28),
    new THREE.Vector3(-1.82, -0.48, 0.24),
  ]);
  const twig2 = new THREE.Mesh(
    new THREE.TubeGeometry(twig2Curve, 16, 0.012, 6, false),
    woodMat
  );
  twig2.castShadow = true;
  swayGroup.add(twig2);

  // Blossom placements along main curve and twigs
  const blossomSpecs = [
    // Main branch
    { pos: [-0.72, -0.12, 0.16], rot: [0.85, 0.2, 0.3], s: 1.05, light: false },
    { pos: [-1.25, -0.23, 0.21], rot: [1.05, -0.25, 0.15], s: 1.15, light: true },
    { pos: [-1.72, -0.16, 0.14], rot: [0.9, 0.18, -0.2], s: 0.95, light: false },
    { pos: [-2.08, -0.06, 0.05], rot: [1.1, 0.35, 0.1], s: 0.85, light: true },
    // Twig 1
    { pos: [-1.06, 0.16, 0.23], rot: [1.15, -0.15, -0.25], s: 1.0, light: true },
    { pos: [-1.42, 0.24, 0.19], rot: [0.95, 0.25, 0.2], s: 0.9, light: false },
    // Twig 2
    { pos: [-1.5, -0.45, 0.29], rot: [1.05, 0.1, -0.18], s: 0.92, light: false },
    { pos: [-1.82, -0.48, 0.25], rot: [0.9, -0.28, 0.22], s: 0.82, light: true },
  ];

  const activeBlossoms =
    density === 'minimal'
      ? blossomSpecs.slice(0, 5)
      : density === 'rich'
        ? blossomSpecs
        : blossomSpecs.slice(0, 7);

  activeBlossoms.forEach((b) => {
    const fl = createMaiFlower(THREE, {
      scale: b.s,
      petalMat: b.light ? petalLightMat : petalMat,
      centerMat,
      stamenMat,
    });
    fl.position.set(...b.pos);
    fl.rotation.set(...b.rot);
    swayGroup.add(fl);
  });

  // Unopened buds for botanical authenticity
  const budSpecs = [
    { pos: [-0.46, -0.04, 0.13], rot: [0.4, 0.2, 0.8], s: 0.95 },
    { pos: [-0.92, 0.08, 0.2], rot: [0.3, -0.2, 0.6], s: 0.85 },
    { pos: [-1.32, -0.36, 0.26], rot: [0.6, 0.3, -0.9], s: 0.9 },
    { pos: [-1.92, -0.12, 0.09], rot: [0.5, -0.1, 0.7], s: 0.8 },
  ];
  budSpecs.slice(0, density === 'minimal' ? 2 : 4).forEach((bd) => {
    const bud = createMaiBud(THREE, { scale: bd.s, calyxMat, budMat: petalLightMat });
    bud.position.set(...bd.pos);
    bud.rotation.set(...bd.rot);
    swayGroup.add(bud);
  });

  root.scale.setScalar(scale);

  return {
    group: root,
    update(t) {
      const a = t * Math.PI * 2 + phase;
      swayGroup.rotation.z = Math.sin(a) * swayAmp;
      swayGroup.rotation.y = Math.cos(a) * (swayAmp * 0.55);
    },
  };
}

/**
 * Creates subtle 3D floating golden Hoa Mai petals that drift in a perfectly seamless loop.
 */
export function createFloatingPetals(
  THREE,
  {
    count = 4,
    bounds = { xMin: 0.4, xMax: 3.4, yMin: 0.1, yMax: 2.1, zMin: -0.9, zMax: 0.8 },
    scale = 1.0,
    seed = 101,
    darkMode = false,
  } = {}
) {
  const group = new THREE.Group();

  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.028, 0.02, -0.04, 0.068, 0, 0.092);
  shape.bezierCurveTo(0.04, 0.068, 0.028, 0.02, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);

  const petals = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? TET_PALETTE.maiYellow : TET_PALETTE.maiYellowLight,
      emissive: new THREE.Color(0xd89c14),
      emissiveIntensity: darkMode ? 0.25 : 0.1,
      roughness: 0.45,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    petals.push({
      mesh,
      mat,
      offset: i / count + rand() * 0.18,
      x0: bounds.xMin + rand() * (bounds.xMax - bounds.xMin),
      z0: bounds.zMin + rand() * (bounds.zMax - bounds.zMin),
      driftX: -0.35 - rand() * 0.4,
      swayAmp: 0.12 + rand() * 0.14,
      rotPhase: rand() * Math.PI * 2,
      baseScale: (0.75 + rand() * 0.45) * scale,
    });
  }

  return {
    group,
    update(t) {
      petals.forEach((p) => {
        const u = (t + p.offset) % 1;
        const env = Math.sin(u * Math.PI); // 0 at start & end -> seamless pop-free fade
        const y = bounds.yMax - u * (bounds.yMax - bounds.yMin);
        const x = p.x0 + u * p.driftX + Math.sin(u * Math.PI * 2 + p.rotPhase) * p.swayAmp;
        const z = p.z0 + Math.cos(u * Math.PI * 2 + p.rotPhase) * (p.swayAmp * 0.6);

        p.mesh.position.set(x, y, z);
        p.mesh.rotation.set(
          p.rotPhase + u * Math.PI * 2,
          p.rotPhase * 0.7 + Math.sin(u * Math.PI * 2) * 0.8,
          p.rotPhase * 1.3 + u * Math.PI * 2
        );
        p.mesh.scale.setScalar(p.baseScale * (0.55 + 0.45 * env));
        p.mat.opacity = 0.88 * Math.min(1, env * 2.2);
      });
    },
  };
}
