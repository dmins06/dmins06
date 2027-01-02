import {
  PALETTE,
  createStudioEnvironment,
  addStudioLights,
  createGrainTexture,
  createRoundedBox,
  createStudioBackdrop,
  easeInOutCubic,
  smoothstep,
  lerp,
} from '../shared.js';
import { createBaoLiXi, createMaiBranch, createFloatingPetals } from '../tet_props.js';

function drawNotebookPage(ctx, w, h, chapter, diagramProg) {
  // Warm ivory cotton paper
  ctx.fillStyle = '#F7EFE8';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural dot grid
  ctx.fillStyle = 'rgba(74, 13, 24, 0.12)';
  for (let y = 36; y < h - 24; y += 22) {
    for (let x = 28; x < w - 24; x += 22) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Page header rule
  ctx.strokeStyle = 'rgba(74, 13, 24, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(28, 56);
  ctx.lineTo(w - 28, 56);
  ctx.stroke();

  ctx.fillStyle = '#821F2D';
  ctx.font = '700 12px DejaVuMono, monospace';
  ctx.fillText(chapter.tag, 28, 42);

  ctx.fillStyle = '#180B10';
  ctx.font = '700 24px DejaVuMono, monospace';
  ctx.fillText(chapter.title, 28, 92);

  ctx.fillStyle = '#4A0D18';
  ctx.font = '13px Inter, sans-serif';
  ctx.fillText(chapter.subtitle, 28, 118);

  // Technical diagram area
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * diagramProg;

  if (chapter.id === 'workflow') {
    const boxes = ['PLAN', 'IMPLEMENT', 'VERIFY', 'GATE'];
    boxes.forEach((b, i) => {
      const bx = 32 + (i % 2) * 165;
      const by = 158 + Math.floor(i / 2) * 102;
      ctx.fillStyle = i === 3 ? '#4A0D18' : '#EFE2D6';
      ctx.strokeStyle = '#4A0D18';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, by, 132, 54, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === 3 ? '#F7EFE8' : '#180B10';
      ctx.font = '700 13px DejaVuMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b, bx + 66, by + 32);
      ctx.textAlign = 'left';
    });
    // Arrows
    ctx.strokeStyle = '#821F2D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(164, 185); ctx.lineTo(196, 185);
    ctx.moveTo(262, 212); ctx.lineTo(262, 258);
    ctx.moveTo(196, 287); ctx.lineTo(164, 287);
    ctx.stroke();
  } else if (chapter.id === 'knowledge') {
    // Selective retrieval layers
    const layers = ['LOCAL INDEX', 'TASK QUERY', 'SELECTIVE RETRIEVAL', 'EVIDENCE PACK'];
    layers.forEach((l, i) => {
      const by = 152 + i * 54;
      const active = i === 2;
      ctx.fillStyle = active ? '#821F2D' : '#EFE2D6';
      ctx.strokeStyle = '#4A0D18';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(36, by, w - 72, 36, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#F7EFE8' : '#180B10';
      ctx.font = '700 12px DejaVuMono, monospace';
      ctx.fillText(`0${i + 1}  ${l}`, 52, by + 23);
    });
  } else {
    // FlowMap context graph
    const nodes = [
      { x: 185, y: 175, label: 'FLOWMAP' },
      { x: 82, y: 262, label: 'MODULES' },
      { x: 288, y: 262, label: 'SYMBOLS' },
      { x: 185, y: 342, label: 'CONTEXT' },
    ];
    const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]];
    ctx.strokeStyle = '#821F2D';
    ctx.lineWidth = 2;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    });
    nodes.forEach((n, i) => {
      ctx.fillStyle = i === 0 ? '#4A0D18' : '#F7EFE8';
      ctx.strokeStyle = '#4A0D18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(n.x - 52, n.y - 18, 104, 36, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#F7EFE8' : '#180B10';
      ctx.font = '700 11px DejaVuMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 4);
      ctx.textAlign = 'left';
    });
  }
  ctx.restore();

  // Footer
  ctx.fillStyle = 'rgba(74, 13, 24, 0.55)';
  ctx.font = '11px DejaVuMono, monospace';
  ctx.fillText('AGENTIX · LOCAL-FIRST FRAMEWORK', 28, h - 26);
}

function createCoverTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, 512, 640);

  // Debossed rose-gold border
  ctx.strokeStyle = '#DAA493';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 440, 568);

  ctx.fillStyle = '#DAA493';
  ctx.font = '18px DejaVuMono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ENGINEERING NOTEBOOK', 256, 160);

  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 62px Inter, sans-serif';
  ctx.fillText('AGENTIX', 256, 250);

  ctx.fillStyle = '#DAA493';
  ctx.font = '16px Inter, sans-serif';
  ctx.fillText('Less Context. Smarter Agents.', 256, 298);

  ctx.strokeStyle = 'rgba(218,164,147,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(130, 340);
  ctx.lineTo(382, 340);
  ctx.stroke();

  ctx.fillStyle = 'rgba(247,239,232,0.75)';
  ctx.font = '14px DejaVuMono, monospace';
  ctx.fillText('SKILLS · KNOWLEDGE · FLOWMAP', 256, 490);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScene({ THREE, renderer, overlay, vignette, frameBorder }) {
  vignette.className = 'vignette-dark';
  frameBorder.className = 'frame-border';

  overlay.innerHTML = `
    <div class="col-left">
      <div class="eyebrow" style="color: ${PALETTE.mutedRose};">
        <span class="dot" style="background: ${PALETTE.mutedRose};"></span>
        <span>02 / AI AGENT ENGINEERING FRAMEWORK</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <div class="display-title" style="font-size: 76px; color: ${PALETTE.ivory};">AGENTIX</div>
        <div class="subtitle" style="font-size: 17px; color: ${PALETTE.mutedRose};">The Engineer's Notebook</div>
        <div class="hairline" style="background: linear-gradient(90deg, ${PALETTE.mutedRose}, rgba(218,164,147,0.06)); margin: 4px 0;"></div>
        <div style="font-size: 13px; line-height: 1.55; color: rgba(247,239,232,0.82);">
          Local-first AI agent skills &amp; context engineering: <b>diminn-workflow</b>, <b>agentix-knowledge</b>, and <b>agentix-flowmap</b>.
        </div>
      </div>
      <div class="phase-strip" id="ag-phases">
        <span class="phase-pill" data-idx="0">diminn-workflow</span>
        <span class="phase-pill" data-idx="1">agentix-knowledge</span>
        <span class="phase-pill" data-idx="2">agentix-flowmap</span>
      </div>
    </div>
  `;

  const pills = Array.from(overlay.querySelectorAll('.phase-pill'));

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#350B14', '#180B10');
  scene.environment = createStudioEnvironment(THREE, renderer, 'dark');

  const camera = new THREE.PerspectiveCamera(31, 1200 / 400, 0.1, 60);
  camera.position.set(1.15, 3.65, 4.35);
  camera.lookAt(0.6, 0.05, 0.1);

  addStudioLights(THREE, scene, 'dark');
  const linen = createGrainTexture(THREE, 'linen');
  const paper = createGrainTexture(THREE, 'paper');

  // Dark studio desk
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshStandardMaterial({ color: 0x1d0a10, roughness: 0.72, metalness: 0.1 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.25;
  desk.receiveShadow = true;
  scene.add(desk);

  const nbGroup = new THREE.Group();
  nbGroup.position.set(1.75, -0.25, 0.12);
  nbGroup.rotation.y = -0.18;
  scene.add(nbGroup);

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x4a0d18,
    roughness: 0.72,
    bumpMap: linen,
    bumpScale: 0.02,
  });
  const frontCoverTex = createCoverTexture(THREE);
  const frontCoverTopMat = new THREE.MeshStandardMaterial({
    map: frontCoverTex,
    roughness: 0.65,
    bumpMap: linen,
    bumpScale: 0.015,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe8,
    roughness: 0.85,
    bumpMap: paper,
    bumpScale: 0.008,
  });

  const pageW = 1.68;
  const pageH = 2.24;

  // Back hardcover (right side stays on desk)
  const backCover = createRoundedBox(THREE, pageW + 0.12, 0.05, pageH + 0.12, 0.04, coverMat, 0.008);
  backCover.position.set(pageW / 2 + 0.02, 0.025, 0);
  nbGroup.add(backCover);

  // Spine
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, pageH + 0.12, 20), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.set(0, 0.11, 0);
  spine.castShadow = true;
  nbGroup.add(spine);

  // Right-side paper block
  const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(pageW, 0.14, pageH), ivoryMat);
  rightBlock.position.set(pageW / 2 + 0.01, 0.12, 0);
  rightBlock.castShadow = true;
  rightBlock.receiveShadow = true;
  nbGroup.add(rightBlock);

  // Left-side paper block (visible once opened)
  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(pageW, 0.11, pageH), ivoryMat);
  leftBlock.position.set(-pageW / 2 - 0.01, 0.135, 0);
  leftBlock.castShadow = true;
  leftBlock.receiveShadow = true;
  leftBlock.visible = false;
  nbGroup.add(leftBlock);

  // Dynamic right base page texture (under turning pages)
  const chapters = [
    { id: 'workflow', tag: 'CHAPTER 01 / SKILL', title: 'diminn-workflow', subtitle: 'Structured engineering gates & verification' },
    { id: 'knowledge', tag: 'CHAPTER 02 / SKILL', title: 'agentix-knowledge', subtitle: 'Selective local-first knowledge retrieval' },
    { id: 'flowmap', tag: 'CHAPTER 03 / SKILL', title: 'agentix-flowmap', subtitle: 'Project architecture & context graph' },
  ];

  const makePageSurface = (ch) => {
    const c = document.createElement('canvas');
    c.width = 380;
    c.height = 500;
    const ctx = c.getContext('2d');
    drawNotebookPage(ctx, c.width, c.height, ch, 1.0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { c, ctx, tex };
  };

  const surf0 = makePageSurface(chapters[0]);
  const surf1 = makePageSurface(chapters[1]);
  const surf2 = makePageSurface(chapters[2]);

  // Base right page displays current uncovered chapter
  const rightPageMat = new THREE.MeshStandardMaterial({
    map: surf0.tex,
    roughness: 0.82,
    bumpMap: paper,
    bumpScale: 0.005,
  });
  const rightPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.04, pageH - 0.04), rightPageMat);
  rightPageMesh.rotation.x = -Math.PI / 2;
  rightPageMesh.position.set(pageW / 2 + 0.01, 0.193, 0);
  rightPageMesh.receiveShadow = true;
  nbGroup.add(rightPageMesh);

  // Left page (inside spread summary)
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = 380;
  leftCanvas.height = 500;
  const lCtx = leftCanvas.getContext('2d');
  lCtx.fillStyle = '#F7EFE8';
  lCtx.fillRect(0, 0, 380, 500);
  lCtx.fillStyle = '#4A0D18';
  lCtx.font = '700 13px DejaVuMono, monospace';
  lCtx.fillText('INDEX // AGENTIX V1.0-RC.1', 30, 52);
  lCtx.strokeStyle = 'rgba(74,13,24,0.22)';
  lCtx.beginPath(); lCtx.moveTo(30, 66); lCtx.lineTo(350, 66); lCtx.stroke();
  ['01  diminn-workflow', '02  agentix-knowledge', '03  agentix-flowmap'].forEach((item, i) => {
    lCtx.fillStyle = '#180B10';
    lCtx.font = '700 17px DejaVuMono, monospace';
    lCtx.fillText(item, 30, 126 + i * 54);
    lCtx.fillStyle = '#821F2D';
    lCtx.font = '12px Inter, sans-serif';
    lCtx.fillText(['Deterministic workflow gates', 'Task-specific retrieval', 'Codebase context mapping'][i], 30, 146 + i * 54);
  });
  lCtx.fillStyle = '#4A0D18';
  lCtx.font = '12px DejaVuMono, monospace';
  lCtx.fillText('546 CPU · 35 CUDA · 26 FLOWMAP TESTS', 30, 444);
  const leftTex = new THREE.CanvasTexture(leftCanvas);
  leftTex.colorSpace = THREE.SRGBColorSpace;
  const leftPageMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(pageW - 0.04, pageH - 0.04),
    new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.82 })
  );
  leftPageMesh.rotation.x = -Math.PI / 2;
  leftPageMesh.position.set(-pageW / 2 - 0.01, 0.193, 0);
  leftPageMesh.visible = false;
  nbGroup.add(leftPageMesh);

  // Turning page mesh (subdivided so we can curve it realistically as it flips!)
  const turnGeo = new THREE.PlaneGeometry(pageW - 0.04, pageH - 0.04, 24, 2);
  turnGeo.rotateX(-Math.PI / 2);
  turnGeo.translate(pageW / 2, 0, 0); // pivot on spine x=0
  const basePos = turnGeo.attributes.position.array.slice();

  const turnMat = new THREE.MeshStandardMaterial({
    map: surf0.tex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const turnMesh = new THREE.Mesh(turnGeo, turnMat);
  turnMesh.position.set(0.01, 0.197, 0);
  turnMesh.castShadow = true;
  turnMesh.visible = false;
  nbGroup.add(turnMesh);

  function deformTurningPage(progress) {
    const pos = turnGeo.attributes.position;
    const angle = progress * Math.PI;
    const arch = Math.sin(angle) * 0.28;
    for (let i = 0; i < pos.count; i++) {
      const ox = basePos[i * 3];
      const oz = basePos[i * 3 + 2];
      const u = ox / pageW;
      const localAngle = angle - Math.sin(angle) * 0.45 * u;
      const x = Math.cos(localAngle) * ox;
      const y = Math.sin(localAngle) * ox + Math.sin(u * Math.PI) * arch;
      pos.setXYZ(i, x, y, oz);
    }
    pos.needsUpdate = true;
    turnGeo.computeVertexNormals();
  }

  // Front hardcover pivot
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0.195, 0);
  nbGroup.add(frontPivot);

  const frontCover = new THREE.Mesh(
    new THREE.BoxGeometry(pageW + 0.12, 0.05, pageH + 0.12),
    [coverMat, coverMat, frontCoverTopMat, coverMat, coverMat, coverMat]
  );
  frontCover.position.set(pageW / 2 + 0.02, 0.025, 0);
  frontCover.castShadow = true;
  frontCover.receiveShadow = true;
  frontPivot.add(frontCover);

  // Burgundy silk ribbon bookmark extending from bottom of spine
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.17, 0.2),
    new THREE.Vector3(0.06, 0.19, 1.15),
    new THREE.Vector3(0.18, 0.04, 1.48),
    new THREE.Vector3(0.32, 0.012, 1.82),
  ]);
  const ribbonMesh = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve, 28, 0.024, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x821f2d, roughness: 0.45, metalness: 0.1 })
  );
  ribbonMesh.scale.y = 0.22;
  nbGroup.add(ribbonMesh);

  // Elegant burgundy & brass pen resting beside the notebook
  const penGroup = new THREE.Group();
  penGroup.position.set(2.12, 0.06, 0.18);
  penGroup.rotation.y = 0.16;
  nbGroup.add(penGroup);

  const penBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.045, 1.65, 20),
    new THREE.MeshStandardMaterial({ color: 0x4a0d18, roughness: 0.25, metalness: 0.35 })
  );
  penBody.rotation.x = Math.PI / 2;
  penBody.castShadow = true;
  penGroup.add(penBody);

  const penBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.12, 20),
    new THREE.MeshStandardMaterial({ color: 0xdaa493, metalness: 0.9, roughness: 0.2 })
  );
  penBand.rotation.x = Math.PI / 2;
  penBand.position.z = 0.18;
  penGroup.add(penBand);

  const penTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0xdaa493, metalness: 0.9, roughness: 0.2 })
  );
  penTip.rotation.x = Math.PI / 2;
  penTip.position.z = 0.94;
  penGroup.add(penTip);

  // Tet seasonal accents: refined red envelope on desk + graceful hoa mai branch at upper-right
  const liXi = createBaoLiXi(THREE, { scale: 0.8, variant: 0 });
  liXi.position.set(4.18, -0.25, -0.84);
  liXi.rotation.y = -0.26;
  scene.add(liXi);

  const maiBranch = createMaiBranch(THREE, {
    scale: 0.92,
    density: 'normal',
    swayAmp: 0.028,
    phase: 1.1,
    darkMode: true,
  });
  maiBranch.group.position.set(5.45, 0.65, -1.42);
  maiBranch.group.rotation.set(0.55, -0.2, 0.1);
  scene.add(maiBranch.group);

  const petals = createFloatingPetals(THREE, {
    count: 4,
    bounds: { xMin: 0.5, xMax: 3.9, yMin: -0.15, yMax: 1.8, zMin: -1.3, zMax: 0.9 },
    scale: 0.82,
    seed: 202,
    darkMode: true,
  });
  scene.add(petals.group);

  return {
    scene,
    camera,
    update(t) {
      // 0.00-0.16: Cover opens
      // 0.16-0.34: Chapter 1 (diminn-workflow) visible
      // 0.34-0.50: Page turns -> reveals agentix-knowledge
      // 0.50-0.64: Chapter 2 visible
      // 0.64-0.80: Page turns -> reveals agentix-flowmap
      // 0.80-0.88: Diagrams hold
      // 0.88-1.00: Cover closes seamlessly
      const openIn = easeInOutCubic(smoothstep(0.0, 0.16, t));
      const closeOut = easeInOutCubic(smoothstep(0.88, 0.99, t));
      const coverOpen = openIn * (1 - closeOut);

      frontPivot.rotation.z = coverOpen * (Math.PI - 0.01);
      frontPivot.position.y = lerp(0.195, 0.055, coverOpen);
      leftBlock.visible = coverOpen > 0.35;
      leftPageMesh.visible = coverOpen > 0.45;

      // Center notebook smoothly as it opens
      nbGroup.position.x = lerp(1.35, 1.92, coverOpen);

      const turn1 = easeInOutCubic(smoothstep(0.34, 0.50, t));
      const turn2 = easeInOutCubic(smoothstep(0.64, 0.80, t));

      if (t >= 0.34 && t < 0.50) {
        rightPageMat.map = surf1.tex;
        turnMat.map = surf0.tex;
        turnMesh.visible = true;
        deformTurningPage(turn1);
      } else if (t >= 0.64 && t < 0.80) {
        rightPageMat.map = surf2.tex;
        turnMat.map = surf1.tex;
        turnMesh.visible = true;
        deformTurningPage(turn2);
      } else {
        turnMesh.visible = false;
        if (t < 0.34 || t >= 0.95) rightPageMat.map = surf0.tex;
        else if (t < 0.64) rightPageMat.map = surf1.tex;
        else rightPageMat.map = surf2.tex;
      }
      rightPageMat.needsUpdate = true;

      maiBranch.update(t);
      petals.update(t);

      // Subtle camera motion
      const ang = t * Math.PI * 2;
      camera.position.x = 1.15 + Math.sin(ang) * 0.14;
      camera.position.y = 3.55 + Math.cos(ang) * 0.08;
      camera.lookAt(0.62, 0.05, 0.1);

      const activeIdx = t < 0.42 ? 0 : t < 0.72 ? 1 : 2;
      pills.forEach((el, i) => {
        const on = i === activeIdx && coverOpen > 0.2;
        el.style.background = on ? PALETTE.wineRed : 'rgba(247,239,232,0.08)';
        el.style.color = on ? PALETTE.ivory : PALETTE.mutedRose;
      });
    },
  };
}
