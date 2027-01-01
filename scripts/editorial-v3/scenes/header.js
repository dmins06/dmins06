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
} from '../shared.js';

function drawStudioScreen(ctx, w, h, t) {
  ctx.fillStyle = '#14080C';
  ctx.fillRect(0, 0, w, h);

  // Subtle top bar
  ctx.fillStyle = '#240B13';
  ctx.fillRect(0, 0, w, 34);
  const dots = ['#DAA493', '#821F2D', '#5B202C'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(22 + i * 16, 17, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#DAA493';
  ctx.font = '12px DejaVuMono, monospace';
  ctx.fillText('DIMINN // ENGINEERING STUDIO', 78, 21);

  // Minimal architectural data architecture schematic
  const pad = 28;
  ctx.strokeStyle = 'rgba(218, 164, 147, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, 52, w - pad * 2, h - 78);

  // Left editorial label inside screen
  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText('SYSTEM ARCHITECTURE', pad + 20, 92);
  ctx.fillStyle = '#DAA493';
  ctx.font = '12px DejaVuMono, monospace';
  ctx.fillText('PIPELINES  ·  FORECASTING  ·  AI AGENTS', pad + 20, 114);

  // Clean horizontal node flow
  const nodes = ['INGEST', 'TRANSFORM', 'MODEL', 'VERIFY'];
  const ny = 188;
  const activeIdx = Math.floor(t * 4) % 4;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 8);

  for (let i = 0; i < nodes.length; i++) {
    const nx = pad + 42 + i * 116;
    const isActive = i === activeIdx;
    if (i < nodes.length - 1) {
      ctx.strokeStyle = isActive ? '#DAA493' : 'rgba(218,164,147,0.28)';
      ctx.lineWidth = isActive ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(nx + 76, ny);
      ctx.lineTo(nx + 116, ny);
      ctx.stroke();
    }
    ctx.fillStyle = isActive ? '#821F2D' : '#220C13';
    ctx.strokeStyle = isActive ? '#F7EFE8' : 'rgba(218,164,147,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(nx, ny - 22, 82, 44, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive ? '#F7EFE8' : '#DAA493';
    ctx.font = '700 11px DejaVuMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(nodes[i], nx + 41, ny + 4);
    ctx.textAlign = 'left';
  }

  // Smooth wave curve at bottom
  ctx.beginPath();
  for (let x = 0; x <= w - pad * 2 - 40; x += 6) {
    const u = x / (w - pad * 2 - 40);
    const y = 278 + Math.sin(u * Math.PI * 3 - t * Math.PI * 2) * 16 + Math.cos(u * Math.PI * 5 + t * Math.PI * 2) * 6;
    if (x === 0) ctx.moveTo(pad + 20 + x, y);
    else ctx.lineTo(pad + 20 + x, y);
  }
  ctx.strokeStyle = '#DAA493';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Subtle status footer
  ctx.fillStyle = `rgba(247, 239, 232, ${0.55 + 0.35 * pulse})`;
  ctx.beginPath();
  ctx.arc(pad + 26, h - 42, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 239, 232, 0.72)';
  ctx.font = '11px DejaVuMono, monospace';
  ctx.fillText('HO CHI MINH CITY · STUDIO EDITION V3', pad + 40, h - 38);
}

function createStudioCardTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 300;
  const ctx = c.getContext('2d');

  // Ivory cotton stock
  ctx.fillStyle = '#F7EFE8';
  ctx.fillRect(0, 0, 512, 300);

  // Deep burgundy header band
  ctx.fillStyle = '#4A0D18';
  ctx.fillRect(0, 0, 512, 68);

  // Fine rose accent line
  ctx.fillStyle = '#DAA493';
  ctx.fillRect(0, 68, 512, 3);

  ctx.fillStyle = '#DAA493';
  ctx.font = '15px DejaVuMono, monospace';
  ctx.fillText('STUDIO CARD  //  UTH · HCMC', 28, 42);

  ctx.fillStyle = '#180B10';
  ctx.font = '700 32px Inter, sans-serif';
  ctx.fillText('LE HOANG DUY MINH', 28, 128);

  ctx.fillStyle = '#821F2D';
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText('Data Engineering', 28, 162);

  ctx.fillStyle = '#4A0D18';
  ctx.font = '15px Inter, sans-serif';
  ctx.fillText('Data Science & AI Engineering', 28, 190);

  ctx.strokeStyle = 'rgba(74, 13, 24, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28, 218);
  ctx.lineTo(484, 218);
  ctx.stroke();

  ctx.fillStyle = '#4A0D18';
  ctx.font = '14px DejaVuMono, monospace';
  ctx.fillText('DIMINN.  /  BUILD · ANALYZE · ENGINEER', 28, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createScene({ THREE, renderer, overlay, vignette, frameBorder }) {
  vignette.className = 'vignette-dark';
  frameBorder.className = 'frame-border';

  overlay.innerHTML = `
    <div class="col-left">
      <div class="eyebrow" style="color: ${PALETTE.mutedRose};">
        <span class="dot" style="background: ${PALETTE.mutedRose};"></span>
        <span>DIMINN — ENGINEERING STUDIO</span>
      </div>
      <div id="hero-block" style="display:flex; flex-direction:column; gap:10px;">
        <div id="hero-title" class="display-title" style="font-size: 98px; color: ${PALETTE.ivory};">DIMINN.</div>
        <div id="hero-name" class="meta-line" style="font-size: 13.5px; letter-spacing: 3.2px; color: ${PALETTE.mutedRose}; font-weight: 700;">LE HOANG DUY MINH</div>
        <div id="hero-rule" class="hairline" style="background: linear-gradient(90deg, ${PALETTE.mutedRose}, rgba(218,164,147,0.08)); margin: 4px 0;"></div>
        <div id="hero-role1" class="subtitle" style="font-size: 20px; color: ${PALETTE.ivory};">Data Engineering</div>
        <div id="hero-role2" style="font-size: 13.5px; color: rgba(247,239,232,0.74); letter-spacing: 0.4px;">Data Science &amp; AI Engineering</div>
      </div>
      <div class="meta-line" style="color: rgba(218,164,147,0.72); font-size: 10.5px; letter-spacing: 1.8px;">
        HO CHI MINH CITY, VIETNAM  ·  BUILD · ANALYZE · ENGINEER
      </div>
    </div>
  `;

  const heroTitle = overlay.querySelector('#hero-title');
  const heroName = overlay.querySelector('#hero-name');
  const heroRole1 = overlay.querySelector('#hero-role1');
  const heroRole2 = overlay.querySelector('#hero-role2');

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#53101D', '#180B10');
  scene.environment = createStudioEnvironment(THREE, renderer, 'dark');

  const camera = new THREE.PerspectiveCamera(31, 1200 / 400, 0.1, 60);
  camera.position.set(1.3, 2.25, 6.2);
  camera.lookAt(0.55, 0.45, 0);

  const lights = addStudioLights(THREE, scene, 'dark');
  const brushed = createGrainTexture(THREE, 'brushed');
  const linen = createGrainTexture(THREE, 'linen');
  const paper = createGrainTexture(THREE, 'paper');

  // Architectural dark walnut/burgundy studio desk surface
  const deskMat = new THREE.MeshStandardMaterial({
    color: 0x240a11,
    roughness: 0.62,
    metalness: 0.12,
    bumpMap: brushed,
    bumpScale: 0.008,
  });
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), deskMat);
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.35;
  desk.receiveShadow = true;
  scene.add(desk);

  // Subtle brass desk inlay strip
  const inlay = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.005, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xdaa493, metalness: 0.85, roughness: 0.25 })
  );
  inlay.position.set(2.0, -0.347, 1.35);
  scene.add(inlay);

  // Studio ensemble group positioned on right half
  const ensemble = new THREE.Group();
  ensemble.position.set(1.85, -0.35, 0.05);
  scene.add(ensemble);

  // 1. Realistic aluminum studio laptop
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0.55, 0.0, -0.25);
  laptopGroup.rotation.y = -0.34;
  ensemble.add(laptopGroup);

  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfc7,
    metalness: 0.84,
    roughness: 0.26,
    bumpMap: brushed,
    bumpScale: 0.004,
  });
  const darkKeyMat = new THREE.MeshStandardMaterial({
    color: 0x1b1014,
    roughness: 0.55,
    metalness: 0.2,
  });

  const base = createRoundedBox(THREE, 2.55, 0.085, 1.72, 0.1, aluMat, 0.014);
  base.position.y = 0.042;
  laptopGroup.add(base);

  // Keyboard well + keys
  const kbWell = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.012, 0.84), darkKeyMat);
  kbWell.position.set(0, 0.084, -0.14);
  laptopGroup.add(kbWell);

  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.008, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xc8bdb4, metalness: 0.72, roughness: 0.28 })
  );
  trackpad.position.set(0, 0.085, 0.54);
  laptopGroup.add(trackpad);

  // Hinged lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.085, -0.82);
  laptopGroup.add(lidPivot);

  const lidBack = createRoundedBox(THREE, 2.55, 0.055, 1.66, 0.1, aluMat, 0.01);
  lidBack.rotation.x = Math.PI / 2;
  lidBack.position.set(0, 0.83, 0);
  lidPivot.add(lidBack);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(2.42, 1.54, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x12090c, roughness: 0.22, metalness: 0.3 })
  );
  bezel.position.set(0, 0.83, 0.03);
  lidPivot.add(bezel);

  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 560;
  scrCanvas.height = 350;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  const scrMat = new THREE.MeshStandardMaterial({
    map: scrTex,
    emissiveMap: scrTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.58,
    roughness: 0.15,
    metalness: 0.05,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.42), scrMat);
  screenMesh.position.set(0, 0.84, 0.038);
  lidPivot.add(screenMesh);

  lidPivot.rotation.x = -0.22; // Open ~103 deg

  // 2. Stacked engineering books on left-front of laptop
  const booksGroup = new THREE.Group();
  booksGroup.position.set(-1.18, 0, 0.38);
  booksGroup.rotation.y = 0.24;
  ensemble.add(booksGroup);

  const bookSpecs = [
    { w: 1.42, h: 0.21, d: 1.02, color: 0x4a0d18, rot: 0.02, y: 0.105 },
    { w: 1.34, h: 0.19, d: 0.96, color: 0x1e0e14, rot: -0.09, y: 0.305 },
    { w: 1.24, h: 0.16, d: 0.9, color: 0x821f2d, rot: 0.07, y: 0.48 },
  ];
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe8,
    roughness: 0.85,
    bumpMap: paper,
    bumpScale: 0.008,
  });
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xdaa493,
    metalness: 0.85,
    roughness: 0.25,
  });

  bookSpecs.forEach((b) => {
    const bg = new THREE.Group();
    bg.position.y = b.y;
    bg.rotation.y = b.rot;
    const coverMat = new THREE.MeshStandardMaterial({
      color: b.color,
      roughness: 0.72,
      bumpMap: linen,
      bumpScale: 0.015,
    });
    const cover = createRoundedBox(THREE, b.w, b.h, b.d, 0.03, coverMat, 0.01);
    bg.add(cover);

    // Ivory pages peeking on front-right edges
    const pages = new THREE.Mesh(new THREE.BoxGeometry(b.w - 0.06, b.h - 0.05, b.d - 0.06), pageMat);
    pages.position.set(0.035, 0, 0.035);
    bg.add(pages);

    // Foil spine bands
    const band = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.65, 0.018, 0.012), foilMat);
    band.position.set(0, 0, b.d / 2 + 0.002);
    bg.add(band);

    booksGroup.add(bg);
  });

  // 3. Floating angled personal studio info card
  const cardGroup = new THREE.Group();
  cardGroup.position.set(1.48, 0.54, 0.82);
  ensemble.add(cardGroup);

  const cardTex = createStudioCardTexture(THREE);
  const cardGeo = new THREE.BoxGeometry(1.18, 0.69, 0.022);
  const cardSideMat = new THREE.MeshStandardMaterial({ color: 0xdaa493, metalness: 0.5, roughness: 0.35 });
  const cardFaceMat = new THREE.MeshStandardMaterial({
    map: cardTex,
    roughness: 0.55,
    metalness: 0.05,
    bumpMap: paper,
    bumpScale: 0.004,
  });
  const cardMesh = new THREE.Mesh(cardGeo, [
    cardSideMat, cardSideMat, cardSideMat, cardSideMat, cardFaceMat, cardSideMat,
  ]);
  cardMesh.castShadow = true;
  cardMesh.receiveShadow = true;
  cardGroup.add(cardMesh);

  return {
    scene,
    camera,
    update(t) {
      const ang = t * Math.PI * 2;

      // Subtle seamless camera drift
      camera.position.x = 1.25 + Math.sin(ang) * 0.16;
      camera.position.y = 2.18 + Math.cos(ang) * 0.07;
      camera.position.z = 6.05 + Math.sin(ang) * 0.12;
      camera.lookAt(0.45, 0.42, 0);

      // Gentle lighting sweep
      lights.key.position.x = 5.2 + Math.sin(ang) * 1.4;
      lights.fill.intensity = 1.15 + 0.25 * Math.sin(ang);

      // Subtle object motion
      lidPivot.rotation.x = -0.21 + Math.sin(ang) * 0.028;
      cardGroup.position.y = 0.55 + Math.sin(ang + 0.7) * 0.055;
      cardGroup.rotation.y = -0.28 + Math.cos(ang) * 0.05;
      cardGroup.rotation.x = -0.14 + Math.sin(ang) * 0.025;
      booksGroup.rotation.y = 0.24 + Math.sin(ang) * 0.02;

      // Update screen animation
      drawStudioScreen(scrCtx, scrCanvas.width, scrCanvas.height, t);
      scrTex.needsUpdate = true;

      // Smooth typography entrance + seamless settle
      const reveal1 = easeOutCubic(smoothstep(0.0, 0.14, t));
      const reveal2 = easeOutCubic(smoothstep(0.05, 0.20, t));
      const reveal3 = easeOutCubic(smoothstep(0.10, 0.25, t));
      // Keep steady through loop, gentle opacity breath at end for seamlessness
      const fadeOut = 1 - 0.0 * smoothstep(0.94, 1.0, t);
      const lift = (v) => (1 - v) * 8;

      heroTitle.style.opacity = String(0.88 + 0.12 * reveal1 * fadeOut);
      heroTitle.style.transform = `translateY(${lift(reveal1) * 0.35}px)`;
      heroName.style.opacity = String(0.85 + 0.15 * reveal2);
      heroRole1.style.opacity = String(0.85 + 0.15 * reveal2);
      heroRole2.style.opacity = String(0.82 + 0.18 * reveal3);
    },
  };
}
