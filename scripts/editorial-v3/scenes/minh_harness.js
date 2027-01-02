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

function createModuleLabelTexture(THREE, code, title, sub) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#24141A';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#DAA493';
  ctx.font = '700 13px DejaVuMono, monospace';
  ctx.fillText(code, 16, 28);
  ctx.fillStyle = '#F7EFE8';
  ctx.font = '700 24px Inter, sans-serif';
  ctx.fillText(title, 16, 60);
  ctx.fillStyle = 'rgba(218,164,147,0.75)';
  ctx.font = '11px DejaVuMono, monospace';
  ctx.fillText(sub, 16, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScene({ THREE, renderer, overlay, vignette, frameBorder }) {
  vignette.className = 'vignette-dark';
  frameBorder.className = 'frame-border';

  overlay.innerHTML = `
    <div class="col-left">
      <div class="eyebrow" style="color: ${PALETTE.mutedRose}; font-size: 10px; letter-spacing: 1.4px; white-space: nowrap;">
        <span class="dot" style="background: ${PALETTE.mutedRose}; flex-shrink: 0;"></span>
        <span>04 / VNPT AI HACKATHON 2026 · TRACK 2: THE BUILDER</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <div class="display-title" style="font-size: 72px; color: ${PALETTE.ivory};">MINH HARNESS</div>
        <div class="subtitle" style="font-size: 16.5px; color: ${PALETTE.mutedRose};">The Agent Machine · Harbor Autonomous Runtime</div>
        <div class="hairline" style="background: linear-gradient(90deg, ${PALETTE.mutedRose}, rgba(218,164,147,0.06)); margin: 4px 0;"></div>
        <div style="font-size: 12.8px; line-height: 1.55; color: rgba(247,239,232,0.82);">
          Containerized agent harness for LLM orchestration, multimodal tool execution, and verification. <b>6/6 local starter-kit validation</b>.
        </div>
      </div>
      <div class="phase-strip" id="mh-phases">
        <span class="phase-pill" data-idx="0">OBSERVE</span>
        <span class="phase-pill" data-idx="1">PLAN</span>
        <span class="phase-pill" data-idx="2">EXECUTE</span>
        <span class="phase-pill" data-idx="3">VERIFY</span>
      </div>
    </div>
  `;

  const pills = Array.from(overlay.querySelectorAll('.phase-pill'));

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#330A14', '#14080C');
  scene.environment = createStudioEnvironment(THREE, renderer, 'dark');

  const camera = new THREE.PerspectiveCamera(31, 1200 / 400, 0.1, 60);
  camera.position.set(1.2, 2.15, 5.85);
  camera.lookAt(0.6, 0.55, 0);

  addStudioLights(THREE, scene, 'dark');
  const brushed = createGrainTexture(THREE, 'brushed');

  // Matte dark studio surface
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshStandardMaterial({ color: 0x1a090e, roughness: 0.65, metalness: 0.18 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.35;
  desk.receiveShadow = true;
  scene.add(desk);

  const station = new THREE.Group();
  station.position.set(1.88, -0.35, 0.05);
  station.rotation.y = -0.36;
  scene.add(station);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x36242a,
    metalness: 0.88,
    roughness: 0.28,
    bumpMap: brushed,
    bumpScale: 0.006,
  });
  const aluTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfc7,
    metalness: 0.9,
    roughness: 0.22,
  });
  const burgundyMetalMat = new THREE.MeshStandardMaterial({
    color: 0x4a0d18,
    metalness: 0.65,
    roughness: 0.35,
  });

  // Heavy machined base plinth
  const plinth = createRoundedBox(THREE, 3.25, 0.18, 1.95, 0.1, metalMat, 0.018);
  plinth.position.y = 0.09;
  station.add(plinth);

  // Subtle brass corner standoffs
  const standoffGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.56, 16);
  [[-1.46, -0.82], [1.46, -0.82], [-1.46, 0.82], [1.46, 0.82]].forEach(([x, z]) => {
    const post = new THREE.Mesh(standoffGeo, aluTrimMat);
    post.position.set(x, 0.94, z);
    post.castShadow = true;
    station.add(post);
  });

  // Top metallic cap frame (open center for acrylic top)
  const topFrame = createRoundedBox(THREE, 3.16, 0.06, 1.86, 0.08, burgundyMetalMat, 0.01);
  topFrame.position.y = 1.72;
  station.add(topFrame);

  // 4 Physical Modular Computing Units inside the enclosure (2x2 rack)
  const moduleSpecs = [
    { code: 'MOD 01', title: 'OBSERVE', sub: 'ENV + CONTEXT', x: -0.72, y: 1.08, z: -0.08 },
    { code: 'MOD 02', title: 'PLAN', sub: 'LLM ORCHESTRATION', x: 0.72, y: 1.08, z: -0.08 },
    { code: 'MOD 03', title: 'EXECUTE', sub: 'DOCKER + TOOLS', x: -0.72, y: 0.48, z: 0.08 },
    { code: 'MOD 04', title: 'VERIFY', sub: 'ATIF + INTEGRITY', x: 0.72, y: 0.48, z: 0.08 },
  ];

  const modules = moduleSpecs.map((spec) => {
    const g = new THREE.Group();
    g.position.set(spec.x, spec.y, spec.z);
    station.add(g);

    const chassis = createRoundedBox(THREE, 1.24, 0.42, 0.92, 0.04, metalMat, 0.01);
    g.add(chassis);

    // Front face plate with crisp label
    const lblTex = createModuleLabelTexture(THREE, spec.code, spec.title, spec.sub);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.34),
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.4, metalness: 0.25 })
    );
    face.position.set(0, 0, 0.465);
    g.add(face);

    // Status LED light bar along top edge of module
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x3b151e,
      emissive: new THREE.Color(0xdaa493),
      emissiveIntensity: 0.05,
      roughness: 0.2,
    });
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.032, 0.025), ledMat);
    ledBar.position.set(0, 0.175, 0.465);
    g.add(ledBar);

    // Internal subtle point glow for active module
    const glow = new THREE.PointLight(0xdaa493, 0, 1.8);
    glow.position.set(0, 0.15, 0.55);
    g.add(glow);

    return { g, ledMat, glow };
  });

  // Organized braided cables connecting modules (TubeGeometry)
  const cableMatWine = new THREE.MeshStandardMaterial({ color: 0x821f2d, roughness: 0.5, metalness: 0.25 });
  const cableMatCopper = new THREE.MeshStandardMaterial({ color: 0xdaa493, roughness: 0.35, metalness: 0.78 });

  const cablePaths = [
    [new THREE.Vector3(-0.1, 1.08, -0.35), new THREE.Vector3(0.0, 1.18, -0.52), new THREE.Vector3(0.1, 1.08, -0.35)],
    [new THREE.Vector3(0.72, 0.88, -0.32), new THREE.Vector3(0.88, 0.76, -0.48), new THREE.Vector3(0.72, 0.68, -0.25)],
    [new THREE.Vector3(-0.72, 0.88, -0.32), new THREE.Vector3(-0.88, 0.76, -0.48), new THREE.Vector3(-0.72, 0.68, -0.25)],
    [new THREE.Vector3(-0.1, 0.48, -0.32), new THREE.Vector3(0.0, 0.38, -0.48), new THREE.Vector3(0.1, 0.48, -0.32)],
  ];
  cablePaths.forEach((pts, i) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.024, 8, false),
      i % 2 === 0 ? cableMatCopper : cableMatWine
    );
    station.add(tube);
  });

  // Main power indicator on plinth front
  const pwrMat = new THREE.MeshStandardMaterial({
    color: 0x4a0d18,
    emissive: new THREE.Color(0xf7efe8),
    emissiveIntensity: 0.0,
  });
  const pwrLed = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 16), pwrMat);
  pwrLed.rotation.x = Math.PI / 2;
  pwrLed.position.set(-1.26, 0.09, 0.975);
  station.add(pwrLed);

  // Transparent Acrylic Enclosure shell with crisp reflective edges
  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7efe8,
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const acrylicBox = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.52, 1.82), acrylicMat);
  acrylicBox.position.y = 0.94;
  station.add(acrylicBox);

  // Crisp edge lines on the acrylic case for architectural realism
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.125, 1.525, 1.825)),
    new THREE.LineBasicMaterial({ color: 0xdaa493, transparent: true, opacity: 0.35 })
  );
  edges.position.y = 0.94;
  station.add(edges);

  // Restrained Tet accents preserving advanced technical computing atmosphere
  const liXi = createBaoLiXi(THREE, { scale: 0.72, variant: 0 });
  liXi.position.set(3.98, -0.35, 0.62);
  liXi.rotation.y = -0.42;
  scene.add(liXi);

  const maiBranch = createMaiBranch(THREE, {
    scale: 0.9,
    density: 'minimal',
    swayAmp: 0.025,
    phase: 1.8,
    darkMode: true,
  });
  maiBranch.group.position.set(6.15, 1.92, -0.6);
  maiBranch.group.rotation.set(0.14, -0.15, 0.1);
  scene.add(maiBranch.group);

  const petals = createFloatingPetals(THREE, {
    count: 3,
    bounds: { xMin: 0.6, xMax: 4.4, yMin: -0.2, yMax: 2.0, zMin: -0.9, zMax: 0.8 },
    scale: 0.78,
    seed: 505,
    darkMode: true,
  });
  scene.add(petals.group);

  return {
    scene,
    camera,
    update(t) {
      // 0.00-0.12: Machine powers on
      // 0.12-0.30: OBSERVE activates
      // 0.30-0.48: PLAN illuminates
      // 0.48-0.68: EXECUTE processes
      // 0.68-0.88: VERIFY confirms
      // 0.88-1.00: Powers down smoothly to initial state
      const powerOn = smoothstep(0.0, 0.12, t) * (1 - smoothstep(0.88, 0.98, t));
      pwrMat.emissiveIntensity = 1.6 * powerOn;

      const windows = [
        [0.12, 0.32],
        [0.30, 0.50],
        [0.48, 0.70],
        [0.68, 0.90],
      ];

      let activeIdx = -1;
      modules.forEach((m, i) => {
        const [s, e] = windows[i];
        const rise = smoothstep(s, s + 0.05, t);
        const fall = 1 - smoothstep(e - 0.05, e, t);
        const active = rise * fall;
        const doneHold = i < 3 ? smoothstep(e - 0.05, e, t) * powerOn * 0.3 : 0;
        const level = Math.max(active, doneHold);
        if (active > 0.35) activeIdx = i;

        const isVerify = i === 3 && active > 0.3;
        m.ledMat.emissive.setHex(isVerify ? 0xf7efe8 : active > 0.3 ? 0xdaa493 : 0x821f2d);
        m.ledMat.emissiveIntensity = 0.08 + level * (isVerify ? 2.4 : 1.9);
        m.glow.intensity = active * 1.4;
      });

      maiBranch.update(t);
      petals.update(t);

      const ang = t * Math.PI * 2;
      camera.position.x = 1.18 + Math.sin(ang) * 0.18;
      camera.position.y = 2.12 + Math.cos(ang) * 0.07;
      camera.lookAt(0.62, 0.56, 0);

      pills.forEach((el, i) => {
        const on = i === activeIdx;
        el.style.background = on ? PALETTE.wineRed : 'rgba(247,239,232,0.08)';
        el.style.color = on ? PALETTE.ivory : PALETTE.mutedRose;
      });
    },
  };
}
