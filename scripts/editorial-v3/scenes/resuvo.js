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

function drawResumeSheet(ctx, w, h, scanY, highlightProg, evalProg) {
  ctx.fillStyle = '#FCF8F4';
  ctx.fillRect(0, 0, w, h);

  // Top burgundy accent bar
  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, w, 14);

  // Generic structural candidate header (no personal info)
  ctx.fillStyle = '#180B10';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText('CANDIDATE PROFILE', 28, 54);
  ctx.fillStyle = '#821F2D';
  ctx.font = '12px DejaVuMono, monospace';
  ctx.fillText('CURRICULUM VITAE  ·  PDF / DOCX EXTRACT', 28, 74);

  ctx.strokeStyle = 'rgba(74,13,24,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28, 90);
  ctx.lineTo(w - 28, 90);
  ctx.stroke();

  // Section 1: Technical Skills
  const drawHighlightBox = (x, y, bw, bh, alpha) => {
    if (alpha <= 0.01) return;
    ctx.fillStyle = `rgba(218, 164, 147, ${0.38 * alpha})`;
    ctx.strokeStyle = `rgba(130, 31, 45, ${0.65 * alpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 5);
    ctx.fill();
    ctx.stroke();
  };

  ctx.fillStyle = '#4A0D18';
  ctx.font = '700 12px DejaVuMono, monospace';
  ctx.fillText('SKILLS & CORE COMPETENCIES', 28, 118);

  const skillTags = ['Python', 'SQL / ETL', 'FastAPI', 'Data Modeling', 'Cloud CI/CD', 'TypeScript'];
  skillTags.forEach((tag, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tx = 28 + col * 112;
    const ty = 132 + row * 34;
    const hAlpha = smoothstep(0.05 + i * 0.08, 0.25 + i * 0.08, highlightProg);
    ctx.fillStyle = hAlpha > 0.3 ? '#4A0D18' : '#EFE5DC';
    ctx.beginPath();
    ctx.roundRect(tx, ty, 102, 24, 4);
    ctx.fill();
    ctx.fillStyle = hAlpha > 0.3 ? '#F7EFE8' : '#2D161C';
    ctx.font = '700 10.5px DejaVuMono, monospace';
    ctx.fillText(tag, tx + 10, ty + 16);
  });

  // Section 2: Experience & Projects
  ctx.fillStyle = '#4A0D18';
  ctx.font = '700 12px DejaVuMono, monospace';
  ctx.fillText('EXPERIENCE & QUALIFICATIONS', 28, 224);

  const expH1 = smoothstep(0.25, 0.55, highlightProg);
  drawHighlightBox(24, 234, w - 48, 72, expH1);
  ctx.fillStyle = '#180B10';
  ctx.font = '700 13px Inter, sans-serif';
  ctx.fillText('Data Engineering & Pipeline Architecture', 34, 256);
  ctx.fillStyle = '#6E4C52';
  ctx.fillRect(34, 268, 260, 7);
  ctx.fillRect(34, 284, 220, 7);

  const expH2 = smoothstep(0.45, 0.78, highlightProg);
  drawHighlightBox(24, 316, w - 48, 72, expH2);
  ctx.fillStyle = '#180B10';
  ctx.font = '700 13px Inter, sans-serif';
  ctx.fillText('Information Systems & AI Integration', 34, 338);
  ctx.fillStyle = '#6E4C52';
  ctx.fillRect(34, 350, 248, 7);
  ctx.fillRect(34, 366, 195, 7);

  // Section 3: ATS Evaluation strip at bottom
  if (evalProg > 0.02) {
    ctx.save();
    ctx.globalAlpha = evalProg;
    ctx.fillStyle = '#4A0D18';
    ctx.beginPath();
    ctx.roundRect(24, 404, w - 48, 74, 6);
    ctx.fill();

    ctx.fillStyle = '#DAA493';
    ctx.font = '700 10px DejaVuMono, monospace';
    ctx.fillText('RESUVO EVALUATION · ADAPTIVE RUBRIC', 38, 426);

    const criteria = ['ATS Readiness', 'Structure', 'Skill Alignment', 'Actionable Gaps'];
    criteria.forEach((cr, i) => {
      const cx = 38 + (i % 2) * 164;
      const cy = 446 + Math.floor(i / 2) * 19;
      ctx.fillStyle = '#DAA493';
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F7EFE8';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(cr, cx + 10, cy);
    });
    ctx.restore();
  }

  // Optical scanning line
  if (scanY >= 0 && scanY <= 1) {
    const sy = 20 + scanY * (h - 40);
    const grad = ctx.createLinearGradient(0, sy - 26, 0, sy + 26);
    grad.addColorStop(0, 'rgba(130, 31, 45, 0)');
    grad.addColorStop(0.5, 'rgba(130, 31, 45, 0.28)');
    grad.addColorStop(1, 'rgba(130, 31, 45, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sy - 26, w, 52);

    ctx.fillStyle = '#821F2D';
    ctx.fillRect(14, sy - 1.5, w - 28, 3);
  }
}

function createModeCardTexture(THREE, title, subtitle, lines) {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 170;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, 360, 170);
  ctx.strokeStyle = '#DAA493';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 344, 154);

  ctx.fillStyle = '#DAA493';
  ctx.font = '700 12px DejaVuMono, monospace';
  ctx.fillText(subtitle, 24, 38);

  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText(title, 24, 76);

  ctx.fillStyle = 'rgba(247,239,232,0.82)';
  ctx.font = '13px Inter, sans-serif';
  lines.forEach((l, i) => ctx.fillText(l, 24, 108 + i * 22));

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
        <span>03 / AI RESUME INTELLIGENCE</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <div class="display-title" style="font-size: 76px; color: ${PALETTE.darkInk};">RESUVO</div>
        <div class="subtitle" style="font-size: 17px; color: ${PALETTE.deepBurgundy};">The Resume Desk</div>
        <div class="hairline" style="background: linear-gradient(90deg, rgba(74,13,24,0.35), rgba(74,13,24,0.04)); margin: 4px 0;"></div>
        <div style="font-size: 13px; line-height: 1.55; color: #3D2027;">
          PDF/DOCX extraction, adaptive career-level rubrics, and dual-mode evaluation: <b>ATS Quick Scan</b> &amp; <b>JD Deep Scan</b>.
        </div>
      </div>
      <div class="phase-strip" id="rs-phases" style="color: ${PALETTE.deepBurgundy};">
        <span class="phase-pill" data-idx="0">EXTRACT</span>
        <span class="phase-pill" data-idx="1">SCAN</span>
        <span class="phase-pill" data-idx="2">QUICK / DEEP</span>
        <span class="phase-pill" data-idx="3">FEEDBACK</span>
      </div>
    </div>
  `;

  const pills = Array.from(overlay.querySelectorAll('.phase-pill'));

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#F5ECE4', '#E5D3C6');
  scene.environment = createStudioEnvironment(THREE, renderer, 'light');

  const camera = new THREE.PerspectiveCamera(30, 1200 / 400, 0.1, 60);
  camera.position.set(1.15, 3.85, 4.3);
  camera.lookAt(0.75, 0.05, 0.05);

  addStudioLights(THREE, scene, 'light');
  const linen = createGrainTexture(THREE, 'linen');
  const paper = createGrainTexture(THREE, 'paper');

  // Desk surface
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshStandardMaterial({ color: 0xeee1d6, roughness: 0.78, metalness: 0.04 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.22;
  desk.receiveShadow = true;
  scene.add(desk);

  const group = new THREE.Group();
  group.position.set(1.82, -0.22, 0.06);
  group.rotation.y = -0.16;
  scene.add(group);

  // Burgundy linen stationery portfolio mat underneath the resume stack
  const folderMat = new THREE.MeshStandardMaterial({
    color: 0x4a0d18,
    roughness: 0.74,
    bumpMap: linen,
    bumpScale: 0.018,
  });
  const folder = createRoundedBox(THREE, 2.38, 0.045, 2.86, 0.06, folderMat, 0.008);
  folder.position.set(-0.32, 0.022, 0);
  group.add(folder);

  // Brass paper weight / stationery bar on the left edge of folder
  const brassBar = createRoundedBox(
    THREE,
    0.16,
    0.09,
    1.18,
    0.03,
    new THREE.MeshStandardMaterial({ color: 0xc9a17b, metalness: 0.88, roughness: 0.22 }),
    0.01
  );
  brassBar.position.set(-1.32, 0.088, -0.35);
  group.add(brassBar);

  // Lower layered ivory resume sheets in stack
  const sheetMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe8,
    roughness: 0.84,
    bumpMap: paper,
    bumpScale: 0.006,
  });
  for (let i = 0; i < 4; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.018, 2.38), sheetMat);
    sh.position.set(-0.28 + (i - 1.5) * 0.018, 0.055 + i * 0.022, (i % 2 === 0 ? 1 : -1) * 0.015);
    sh.rotation.y = (i - 1.5) * 0.022;
    sh.castShadow = true;
    sh.receiveShadow = true;
    group.add(sh);
  }

  // Hero top resume sheet that slides out & gets scanned
  const resCanvas = document.createElement('canvas');
  resCanvas.width = 390;
  resCanvas.height = 510;
  const resCtx = resCanvas.getContext('2d');
  const resTex = new THREE.CanvasTexture(resCanvas);
  resTex.colorSpace = THREE.SRGBColorSpace;
  resTex.anisotropy = 8;

  const topSheetMat = new THREE.MeshStandardMaterial({
    map: resTex,
    roughness: 0.78,
    bumpMap: paper,
    bumpScale: 0.005,
  });
  const topSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.018, 2.38),
    [sheetMat, sheetMat, topSheetMat, sheetMat, sheetMat, sheetMat]
  );
  topSheet.castShadow = true;
  topSheet.receiveShadow = true;
  group.add(topSheet);

  // Floating 3D editorial indicator plaques for ATS Quick Scan & JD Deep Scan
  const quickTex = createModeCardTexture(THREE, 'ATS Quick Scan', 'MODE 01  ·  NO JD', [
    '7-criteria ATS readiness check',
    'Structure, clarity & completeness',
  ]);
  const deepTex = createModeCardTexture(THREE, 'JD Deep Scan', 'MODE 02  ·  TARGET ROLE', [
    'Job-description skill matching',
    'Evidence-backed gap analysis',
  ]);

  const cardSide = new THREE.MeshStandardMaterial({ color: 0xdaa493, metalness: 0.65, roughness: 0.28 });
  const makePlaque = (tex) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.032, 0.58),
      [cardSide, cardSide, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }), cardSide, cardSide, cardSide]
    );
    m.castShadow = true;
    return m;
  };

  const quickCard = makePlaque(quickTex);
  quickCard.position.set(1.52, 0.28, -0.45);
  group.add(quickCard);

  const deepCard = makePlaque(deepTex);
  deepCard.position.set(1.52, 0.28, 0.35);
  group.add(deepCard);

  // Tet seasonal accents: tasteful red envelope near folder + delicate mai branch at upper-right edge
  const liXi = createBaoLiXi(THREE, { scale: 0.74, variant: 0 });
  liXi.position.set(-1.72, 0.0, 1.28);
  liXi.rotation.y = 0.28;
  group.add(liXi);

  const maiBranch = createMaiBranch(THREE, {
    scale: 0.9,
    density: 'normal',
    swayAmp: 0.026,
    phase: 2.1,
    darkMode: false,
  });
  maiBranch.group.position.set(5.65, 0.52, -1.38);
  maiBranch.group.rotation.set(0.62, -0.18, 0.08);
  scene.add(maiBranch.group);

  const petals = createFloatingPetals(THREE, {
    count: 3,
    bounds: { xMin: 0.8, xMax: 4.0, yMin: -0.1, yMax: 1.8, zMin: -1.3, zMax: 0.9 },
    scale: 0.8,
    seed: 303,
    darkMode: false,
  });
  scene.add(petals.group);

  return {
    scene,
    camera,
    update(t) {
      // 0.00-0.16: Top resume slides out
      // 0.16-0.46: Scanning line moves across + highlights appear
      // 0.44-0.64: ATS Quick Scan & JD Deep Scan cards appear
      // 0.58-0.84: Evaluation results revealed on sheet
      // 0.84-1.00: Cards tuck away & sheet returns to stack
      const slideIn = easeInOutCubic(smoothstep(0.0, 0.16, t));
      const slideOut = easeInOutCubic(smoothstep(0.84, 0.99, t));
      const slid = slideIn * (1 - slideOut);

      topSheet.position.x = lerp(-0.28, 0.24, slid);
      topSheet.position.y = lerp(0.145, 0.24, slid);
      topSheet.position.z = lerp(0.0, 0.14, slid);
      topSheet.rotation.y = lerp(0.02, 0.07, slid);

      const scanActive = t >= 0.16 && t <= 0.48;
      const scanY = scanActive ? (t - 0.16) / 0.32 : -1;
      const highlightProg = smoothstep(0.2, 0.52, t) * (1 - smoothstep(0.82, 0.92, t));
      const evalProg = smoothstep(0.56, 0.72, t) * (1 - smoothstep(0.82, 0.92, t));

      drawResumeSheet(resCtx, resCanvas.width, resCanvas.height, scanY, highlightProg, evalProg);
      resTex.needsUpdate = true;

      const cardIn1 = easeOutCubic(smoothstep(0.42, 0.56, t)) * (1 - smoothstep(0.82, 0.94, t));
      const cardIn2 = easeOutCubic(smoothstep(0.48, 0.62, t)) * (1 - smoothstep(0.82, 0.94, t));

      quickCard.visible = cardIn1 > 0.02;
      quickCard.position.x = lerp(2.35, 1.56, cardIn1);
      quickCard.position.y = lerp(0.04, 0.32, cardIn1);
      quickCard.rotation.x = 0.22;

      deepCard.visible = cardIn2 > 0.02;
      deepCard.position.x = lerp(2.35, 1.56, cardIn2);
      deepCard.position.y = lerp(0.04, 0.28, cardIn2);
      deepCard.rotation.x = 0.22;

      maiBranch.update(t);
      petals.update(t);

      const ang = t * Math.PI * 2;
      camera.position.x = 1.15 + Math.sin(ang) * 0.12;
      camera.position.y = 3.82 + Math.cos(ang) * 0.06;
      camera.lookAt(0.78, 0.08, 0.06);

      const activeIdx = t < 0.17 ? 0 : t < 0.45 ? 1 : t < 0.64 ? 2 : t < 0.88 ? 3 : 0;
      pills.forEach((el, i) => {
        const on = i === activeIdx;
        el.style.background = on ? PALETTE.deepBurgundy : 'rgba(74,13,24,0.08)';
        el.style.color = on ? PALETTE.ivory : PALETTE.deepBurgundy;
      });
    },
  };
}
