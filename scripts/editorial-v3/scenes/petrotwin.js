import {
  PALETTE,
  createStudioEnvironment,
  addStudioLights,
  createGrainTexture,
  createRoundedBox,
  createStudioBackdrop,
  easeInOutCubic,
  easeOutCubic,
  smoothstep,
  lerp,
} from '../shared.js';
import { createBaoLiXi, createMaiBranch, createFloatingPetals } from '../tet_props.js';

function drawPetroScreen(ctx, w, h, p) {
  const { illum, pipeProg, chartProg, sarimaxProg } = p;

  ctx.fillStyle = '#12080B';
  ctx.fillRect(0, 0, w, h);

  if (illum <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = illum;

  // Ivory editorial dashboard canvas
  ctx.fillStyle = '#FAF5F0';
  ctx.fillRect(0, 0, w, h);

  // Top header bar
  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, w, 40);
  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 13px DejaVuMono, monospace';
  ctx.fillText('PETROTWIN V2  ·  FUEL MARKET INTELLIGENCE', 18, 25);
  ctx.fillStyle = '#DAA493';
  ctx.font = '11px DejaVuMono, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('SARIMAX ENGINE', w - 18, 25);
  ctx.textAlign = 'left';

  // Stage 1: Bronze -> Silver -> Gold Pipeline strip
  const stages = [
    { name: '8 SOURCES', sub: 'Brent · WTI · FX' },
    { name: 'BRONZE', sub: 'Raw Ingest' },
    { name: 'SILVER', sub: 'Cleaned ETL' },
    { name: 'GOLD', sub: '1,426 Records' },
  ];
  const py = 56;
  const sw = 122;
  const gap = 16;

  stages.forEach((st, i) => {
    const sp = smoothstep(i * 0.2, i * 0.2 + 0.35, pipeProg);
    const x = 20 + i * (sw + gap);
    ctx.save();
    ctx.globalAlpha = illum * (0.2 + 0.8 * sp);
    ctx.fillStyle = i === 3 && sp > 0.6 ? '#4A0D18' : '#F2E7DD';
    ctx.strokeStyle = sp > 0.5 ? '#821F2D' : 'rgba(74,13,24,0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, py, sw, 46, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = i === 3 && sp > 0.6 ? '#F7EFE8' : '#4A0D18';
    ctx.font = '700 12px DejaVuMono, monospace';
    ctx.fillText(st.name, x + 10, py + 20);
    ctx.fillStyle = i === 3 && sp > 0.6 ? '#DAA493' : '#7A4A52';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText(st.sub, x + 10, py + 36);

    if (i < stages.length - 1) {
      ctx.strokeStyle = sp > 0.5 ? '#821F2D' : 'rgba(74,13,24,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + sw + 2, py + 23);
      ctx.lineTo(x + sw + gap - 3, py + 23);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Stage 2: Fuel-price forecasting chart
  const cx = 20, cy = 118, cw = 358, ch = 208;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(74,13,24,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#180B10';
  ctx.font = '700 12px Inter, sans-serif';
  ctx.fillText('E10 RON95 · SARIMAX Forecast Trajectory', cx + 14, cy + 22);

  // Grid lines
  ctx.strokeStyle = 'rgba(74,13,24,0.08)';
  for (let g = 0; g < 4; g++) {
    const gy = cy + 48 + g * 38;
    ctx.beginPath();
    ctx.moveTo(cx + 14, gy);
    ctx.lineTo(cx + cw - 14, gy);
    ctx.stroke();
  }

  // Historical + Forecast series (illustrative curve shape matching V2 SARIMAX)
  const pts = [
    0.68, 0.64, 0.66, 0.58, 0.53, 0.56, 0.49, 0.44, 0.46, 0.39, 0.35, 0.31,
  ];
  const splitIdx = 7;
  const maxDraw = Math.max(1, Math.floor(chartProg * (pts.length - 1) * 10) / 10);

  if (chartProg > 0.01) {
    // Confidence band for forecast portion
    if (maxDraw > splitIdx) {
      ctx.fillStyle = 'rgba(218, 164, 147, 0.28)';
      ctx.beginPath();
      for (let i = splitIdx; i < pts.length; i++) {
        const frac = Math.min(i, maxDraw);
        const px = cx + 18 + (frac / (pts.length - 1)) * (cw - 36);
        const pyVal = cy + 44 + pts[i] * 135 - (i - splitIdx) * 4.5;
        if (i === splitIdx) ctx.moveTo(px, pyVal);
        else ctx.lineTo(px, pyVal);
        if (i >= maxDraw) break;
      }
      for (let i = Math.min(pts.length - 1, Math.floor(maxDraw)); i >= splitIdx; i--) {
        const px = cx + 18 + (i / (pts.length - 1)) * (cw - 36);
        const pyVal = cy + 44 + pts[i] * 135 + (i - splitIdx) * 4.5;
        ctx.lineTo(px, pyVal);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Historical line (Dark Ink)
    ctx.beginPath();
    for (let i = 0; i <= Math.min(splitIdx, maxDraw); i++) {
      const px = cx + 18 + (i / (pts.length - 1)) * (cw - 36);
      const pyVal = cy + 44 + pts[i] * 135;
      if (i === 0) ctx.moveTo(px, pyVal);
      else ctx.lineTo(px, pyVal);
    }
    ctx.strokeStyle = '#180B10';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Forecast line (Wine Red)
    if (maxDraw > splitIdx) {
      ctx.beginPath();
      for (let i = splitIdx; i <= Math.min(pts.length - 1, Math.ceil(maxDraw)); i++) {
        const px = cx + 18 + (i / (pts.length - 1)) * (cw - 36);
        const pyVal = cy + 44 + pts[i] * 135;
        if (i === splitIdx) ctx.moveTo(px, pyVal);
        else ctx.lineTo(px, pyVal);
      }
      ctx.strokeStyle = '#821F2D';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // Stage 3: Right side SARIMAX V2 Results card
  const rx = 392, ry = 118, rw = 168, rh = 208;
  ctx.save();
  ctx.globalAlpha = illum * (0.18 + 0.82 * sarimaxProg);
  ctx.fillStyle = '#4A0D18';
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 8);
  ctx.fill();

  ctx.fillStyle = '#DAA493';
  ctx.font = '700 10.5px DejaVuMono, monospace';
  ctx.fillText('V2 EXPERIMENT', rx + 14, ry + 26);

  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 28px Inter, sans-serif';
  ctx.fillText('883.34', rx + 14, ry + 66);
  ctx.fillStyle = '#DAA493';
  ctx.font = '11px DejaVuMono, monospace';
  ctx.fillText('VND/L MAE', rx + 14, ry + 84);

  ctx.strokeStyle = 'rgba(218,164,147,0.28)';
  ctx.beginPath();
  ctx.moveTo(rx + 14, ry + 102);
  ctx.lineTo(rx + rw - 14, ry + 102);
  ctx.stroke();

  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 14px Inter, sans-serif';
  ctx.fillText('19.1% better', rx + 14, ry + 128);
  ctx.fillStyle = 'rgba(247,239,232,0.75)';
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText('vs. naive baseline', rx + 14, ry + 145);

  ctx.fillStyle = '#DAA493';
  ctx.font = '10px DejaVuMono, monospace';
  ctx.fillText('EXOGENOUS:', rx + 14, ry + 174);
  ctx.fillStyle = '#F7EFE8';
  ctx.fillText('Brent · WTI · FX', rx + 14, ry + 190);
  ctx.restore();

  ctx.restore();
}

function createReportTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F7EFE8';
  ctx.fillRect(0, 0, 384, 512);

  // Burgundy left spine binding
  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, 44, 512);
  ctx.fillStyle = '#DAA493';
  ctx.fillRect(44, 0, 3, 512);

  ctx.fillStyle = '#821F2D';
  ctx.font = '700 13px DejaVuMono, monospace';
  ctx.fillText('RESEARCH BRIEF  //  V2', 66, 68);

  ctx.fillStyle = '#180B10';
  ctx.font = '700 32px Inter, sans-serif';
  ctx.fillText('VIETNAM', 66, 126);
  ctx.fillText('FUEL MARKET', 66, 162);

  ctx.fillStyle = '#4A0D18';
  ctx.font = '15px Inter, sans-serif';
  ctx.fillText('SARIMAX Forecasting &', 66, 204);
  ctx.fillText('Bronze–Silver–Gold ETL', 66, 226);

  ctx.strokeStyle = 'rgba(74,13,24,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(66, 260);
  ctx.lineTo(348, 260);
  ctx.stroke();

  // Mini graphic lines
  ctx.strokeStyle = '#821F2D';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(66, 360);
  ctx.lineTo(130, 342);
  ctx.lineTo(195, 348);
  ctx.lineTo(260, 315);
  ctx.lineTo(335, 296);
  ctx.stroke();

  ctx.fillStyle = '#4A0D18';
  ctx.font = '12px DejaVuMono, monospace';
  ctx.fillText('PETROTWIN  ·  TIDB CLOUD', 66, 464);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createScene({ THREE, renderer, overlay, vignette, frameBorder }) {
  vignette.className = 'vignette-light';
  frameBorder.className = 'frame-border light';

  overlay.innerHTML = `
    <div class="col-left">
      <div class="eyebrow" style="color: ${PALETTE.wineRed};">
        <span class="dot" style="background: ${PALETTE.wineRed};"></span>
        <span>01 / DATA ENGINEERING · FORECASTING</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <div class="display-title" style="font-size: 76px; color: ${PALETTE.darkInk};">PETROTWIN</div>
        <div class="subtitle" style="font-size: 17px; color: ${PALETTE.deepBurgundy};">Fuel Market Intelligence · V2</div>
        <div class="hairline" style="background: linear-gradient(90deg, rgba(74,13,24,0.35), rgba(74,13,24,0.04)); margin: 4px 0;"></div>
        <div style="font-size: 13px; line-height: 1.55; color: #3D2027;">
          Bronze–Silver–Gold ETL across <b>8 sources</b> (<b>1,426 Gold records</b>) with SARIMAX forecasting (<b>883.34 VND/L MAE</b>).
        </div>
      </div>
      <div class="phase-strip" id="pt-phases" style="color: ${PALETTE.deepBurgundy};">
        <span class="phase-pill" data-idx="0">OPEN</span>
        <span class="phase-pill" data-idx="1">PIPELINE</span>
        <span class="phase-pill" data-idx="2">FORECAST</span>
        <span class="phase-pill" data-idx="3">SARIMAX V2</span>
      </div>
    </div>
  `;

  const pills = Array.from(overlay.querySelectorAll('.phase-pill'));

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#F7EFE8', '#E7D8CC');
  scene.environment = createStudioEnvironment(THREE, renderer, 'light');

  const camera = new THREE.PerspectiveCamera(30, 1200 / 400, 0.1, 60);
  camera.position.set(1.15, 2.35, 6.1);
  camera.lookAt(0.55, 0.42, 0);

  addStudioLights(THREE, scene, 'light');
  const brushed = createGrainTexture(THREE, 'brushed');
  const paper = createGrainTexture(THREE, 'paper');

  // Warm stone studio desk
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshStandardMaterial({ color: 0xefe4da, roughness: 0.78, metalness: 0.04 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.38;
  desk.receiveShadow = true;
  scene.add(desk);

  const stage = new THREE.Group();
  stage.position.set(1.85, -0.38, 0.08);
  scene.add(stage);

  // Realistic 3/4 angle laptop
  const laptop = new THREE.Group();
  laptop.position.set(-0.22, 0, -0.08);
  laptop.rotation.y = -0.44;
  stage.add(laptop);

  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd8cec6,
    metalness: 0.85,
    roughness: 0.24,
    bumpMap: brushed,
    bumpScale: 0.004,
  });
  const base = createRoundedBox(THREE, 2.75, 0.09, 1.84, 0.1, aluMat, 0.014);
  base.position.y = 0.045;
  laptop.add(base);

  const kbWell = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.012, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x201318, roughness: 0.5 })
  );
  kbWell.position.set(0, 0.09, -0.14);
  laptop.add(kbWell);

  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.008, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xc8bdb4, metalness: 0.75, roughness: 0.26 })
  );
  trackpad.position.set(0, 0.091, 0.58);
  laptop.add(trackpad);

  // Hinged lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.09, -0.88);
  laptop.add(lidPivot);

  const lidShell = createRoundedBox(THREE, 2.75, 0.055, 1.76, 0.1, aluMat, 0.01);
  lidShell.rotation.x = Math.PI / 2;
  lidShell.position.set(0, 0.88, 0);
  lidPivot.add(lidShell);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.64, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x150a0e, roughness: 0.2, metalness: 0.25 })
  );
  bezel.position.set(0, 0.88, 0.03);
  lidPivot.add(bezel);

  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 580;
  scrCanvas.height = 350;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  const scrMat = new THREE.MeshStandardMaterial({
    map: scrTex,
    emissiveMap: scrTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.45,
    roughness: 0.14,
  });
  const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 1.5), scrMat);
  scrMesh.position.set(0, 0.89, 0.038);
  lidPivot.add(scrMesh);

  // Printed Fuel Market Research Report beside the laptop
  const reportGroup = new THREE.Group();
  reportGroup.position.set(1.88, 0.04, 0.42);
  reportGroup.rotation.y = 0.28;
  stage.add(reportGroup);

  const repTex = createReportTexture(THREE);
  const repSide = new THREE.MeshStandardMaterial({ color: 0xefe3d8, roughness: 0.85 });
  const repTop = new THREE.MeshStandardMaterial({
    map: repTex,
    roughness: 0.72,
    bumpMap: paper,
    bumpScale: 0.005,
  });
  const repMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.075, 1.48),
    [repSide, repSide, repTop, repSide, repSide, repSide]
  );
  repMesh.castShadow = true;
  repMesh.receiveShadow = true;
  reportGroup.add(repMesh);

  // Tet seasonal accents: one small bao li xi near laptop, one mai branch at right frame edge, gentle petals
  const liXi = createBaoLiXi(THREE, { scale: 0.72, variant: 0 });
  liXi.position.set(-1.55, 0.0, 0.78);
  liXi.rotation.y = 0.34;
  stage.add(liXi);

  const maiBranch = createMaiBranch(THREE, {
    scale: 0.88,
    density: 'normal',
    swayAmp: 0.028,
    phase: 0.2,
    darkMode: false,
  });
  maiBranch.group.position.set(3.55, 1.85, -0.55);
  maiBranch.group.rotation.set(0.12, -0.18, 0.14);
  stage.add(maiBranch.group);

  const petals = createFloatingPetals(THREE, {
    count: 4,
    bounds: { xMin: 0.4, xMax: 3.3, yMin: -0.25, yMax: 2.0, zMin: -0.8, zMax: 0.9 },
    scale: 0.88,
    seed: 101,
    darkMode: false,
  });
  scene.add(petals.group);

  return {
    scene,
    camera,
    update(t) {
      // Seamless 6-step sequence:
      // 0.00-0.16: Laptop opens
      // 0.14-0.24: Screen illuminates
      // 0.22-0.44: Pipeline animates
      // 0.42-0.66: Forecast chart draws
      // 0.62-0.84: SARIMAX results highlight & hold
      // 0.84-1.00: Screen dims & lid closes back to initial pose
      const openIn = easeInOutCubic(smoothstep(0.0, 0.16, t));
      const closeOut = easeInOutCubic(smoothstep(0.86, 0.99, t));
      const lidOpen = openIn * (1 - closeOut);

      // Closed = +PI/2 (flat on keyboard), Open = -0.22 rad (~103 deg)
      lidPivot.rotation.x = lerp(Math.PI / 2 - 0.03, -0.22, lidOpen);

      const illumIn = easeOutCubic(smoothstep(0.13, 0.23, t));
      const illumOut = 1 - smoothstep(0.83, 0.91, t);
      const illum = illumIn * illumOut;

      const pipeProg = smoothstep(0.21, 0.44, t);
      const chartProg = smoothstep(0.41, 0.66, t);
      const sarimaxProg = smoothstep(0.62, 0.78, t);

      scrMat.emissiveIntensity = 0.48 * illum;
      drawPetroScreen(scrCtx, scrCanvas.width, scrCanvas.height, {
        illum,
        pipeProg,
        chartProg,
        sarimaxProg,
      });
      scrTex.needsUpdate = true;

      maiBranch.update(t);
      petals.update(t);

      // Subtle seamless camera breathing
      const ang = t * Math.PI * 2;
      camera.position.x = 1.12 + Math.sin(ang) * 0.14;
      camera.position.y = 2.32 + Math.cos(ang) * 0.05;
      camera.lookAt(0.55, 0.44, 0);

      // Active phase pill highlight
      const activeIdx = t < 0.22 ? 0 : t < 0.43 ? 1 : t < 0.64 ? 2 : t < 0.88 ? 3 : 0;
      pills.forEach((el, i) => {
        const on = i === activeIdx;
        el.style.background = on ? PALETTE.deepBurgundy : 'rgba(74,13,24,0.08)';
        el.style.color = on ? PALETTE.ivory : PALETTE.deepBurgundy;
      });
    },
  };
}
