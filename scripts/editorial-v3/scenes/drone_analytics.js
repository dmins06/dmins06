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

function createTopoMapTexture(THREE, layerProg, pipeProg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Ivory cartographic paper base
  ctx.fillStyle = '#F3E9E0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle coordinate grid
  ctx.strokeStyle = 'rgba(74, 13, 24, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  // Concentric topographic contour rings
  const centers = [
    { x: 190, y: 210, rx: 140, ry: 95 },
    { x: 345, y: 315, rx: 120, ry: 85 },
  ];
  ctx.strokeStyle = `rgba(130, 31, 45, ${0.18 + 0.45 * layerProg})`;
  ctx.lineWidth = 1.6;
  centers.forEach((ctr) => {
    for (let k = 1; k <= 6; k++) {
      ctx.beginPath();
      ctx.ellipse(ctr.x, ctr.y, ctr.rx * (k / 6), ctr.ry * (k / 6), 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Telemetry corridor route
  if (layerProg > 0.1) {
    ctx.save();
    ctx.globalAlpha = layerProg;
    ctx.strokeStyle = '#4A0D18';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(78, 370);
    ctx.quadraticCurveTo(210, 220, 345, 315);
    ctx.quadraticCurveTo(410, 250, 440, 128);
    ctx.stroke();
    ctx.setLineDash([]);

    // Data points
    const pts = [[78, 370], [190, 210], [345, 315], [440, 128]];
    pts.forEach(([px, py]) => {
      ctx.fillStyle = '#821F2D';
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F7EFE8';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
  }

  // Bottom pipeline ribbon directly on research table
  const stages = ['INGEST', 'PANDERA SCHEMA', 'PARQUET'];
  stages.forEach((st, i) => {
    const sp = smoothstep(i * 0.28, i * 0.28 + 0.34, pipeProg);
    const bx = 28 + i * 156;
    const by = 434;
    ctx.save();
    ctx.globalAlpha = 0.2 + 0.8 * sp;
    ctx.fillStyle = sp > 0.5 ? '#4A0D18' : '#E5D5C8';
    ctx.beginPath();
    ctx.roundRect(bx, by, 142, 42, 6);
    ctx.fill();
    ctx.fillStyle = sp > 0.5 ? '#F7EFE8' : '#4A0D18';
    ctx.font = '700 11.5px DejaVuMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(st, bx + 71, by + 25);
    ctx.textAlign = 'left';
    ctx.restore();
  });

  return c;
}

export function createScene({ THREE, renderer, overlay, vignette, frameBorder }) {
  vignette.className = 'vignette-light';
  frameBorder.className = 'frame-border light';

  overlay.innerHTML = `
    <div class="col-left">
      <div class="eyebrow" style="color: ${PALETTE.wineRed};">
        <span class="dot" style="background: ${PALETTE.wineRed};"></span>
        <span>05 / RESEARCH LAB</span>
        <span class="status-pill" style="background: rgba(130,31,45,0.12); color: ${PALETTE.wineRed}; border: 1px solid rgba(130,31,45,0.35);">IN DEVELOPMENT</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <div class="display-title" style="font-size: 68px; color: ${PALETTE.darkInk};">DRONE ANALYTICS</div>
        <div class="subtitle" style="font-size: 16.5px; color: ${PALETTE.deepBurgundy};">Civilian UAS · Transport &amp; Logistics</div>
        <div class="hairline" style="background: linear-gradient(90deg, rgba(74,13,24,0.35), rgba(74,13,24,0.04)); margin: 4px 0;"></div>
        <div style="font-size: 13px; line-height: 1.55; color: #3D2027;">
          Provenance-first ETL across <b>applications</b>, <b>performance</b>, and <b>market</b> datasets with Pandera schema validation and Parquet output.
        </div>
      </div>
      <div class="phase-strip" id="da-phases" style="color: ${PALETTE.deepBurgundy};">
        <span class="phase-pill" data-idx="0">SURVEY</span>
        <span class="phase-pill" data-idx="1">INGEST</span>
        <span class="phase-pill" data-idx="2">SCHEMA</span>
        <span class="phase-pill" data-idx="3">PARQUET</span>
      </div>
    </div>
  `;

  const pills = Array.from(overlay.querySelectorAll('.phase-pill'));

  const scene = new THREE.Scene();
  scene.background = createStudioBackdrop(THREE, '#F4ECE5', '#E2D2C5');
  scene.environment = createStudioEnvironment(THREE, renderer, 'light');

  const camera = new THREE.PerspectiveCamera(31, 1200 / 400, 0.1, 60);
  camera.position.set(1.1, 2.7, 5.55);
  camera.lookAt(0.62, 0.38, 0);

  addStudioLights(THREE, scene, 'light');
  const paper = createGrainTexture(THREE, 'paper');

  // Studio table
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshStandardMaterial({ color: 0xede0d5, roughness: 0.8, metalness: 0.04 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.35;
  desk.receiveShadow = true;
  scene.add(desk);

  const lab = new THREE.Group();
  lab.position.set(1.85, -0.35, 0.05);
  lab.rotation.y = -0.24;
  scene.add(lab);

  // Architectural topographic map plinth
  const mapBase = createRoundedBox(
    THREE,
    3.55,
    0.16,
    2.55,
    0.08,
    new THREE.MeshStandardMaterial({ color: 0x4a0d18, roughness: 0.65, metalness: 0.12 }),
    0.015
  );
  mapBase.position.y = 0.08;
  lab.add(mapBase);

  // Displaced 3D topographic terrain surface on top of plinth
  const topoGeo = new THREE.PlaneGeometry(3.32, 2.34, 48, 36);
  topoGeo.rotateX(-Math.PI / 2);
  const posAttr = topoGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const peak1 = 0.24 * Math.exp(-((x + 0.55) ** 2 + (z + 0.22) ** 2) / 0.55);
    const peak2 = 0.19 * Math.exp(-((x - 0.68) ** 2 + (z - 0.28) ** 2) / 0.48);
    // Keep front margin flat for pipeline labels
    const flatMask = smoothstep(0.62, 0.92, z);
    posAttr.setY(i, (peak1 + peak2) * (1 - flatMask));
  }
  topoGeo.computeVertexNormals();

  const topoTex = new THREE.CanvasTexture(createTopoMapTexture(THREE, 0, 0));
  topoTex.colorSpace = THREE.SRGBColorSpace;
  topoTex.anisotropy = 8;

  const topoMesh = new THREE.Mesh(
    topoGeo,
    new THREE.MeshStandardMaterial({
      map: topoTex,
      roughness: 0.78,
      bumpMap: paper,
      bumpScale: 0.006,
    })
  );
  topoMesh.position.y = 0.168;
  topoMesh.receiveShadow = true;
  topoMesh.castShadow = true;
  lab.add(topoMesh);

  // 3D Telemetry Pins rising above terrain
  const pinPositions = [[-0.55, 0.42, -0.22], [0.68, 0.37, 0.28], [-1.05, 0.22, 0.42], [1.05, 0.22, -0.45]];
  const pins = pinPositions.map(([x, y, z]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.26, 10),
      new THREE.MeshStandardMaterial({ color: 0x4a0d18 })
    );
    stem.position.y = 0.13;
    g.add(stem);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x821f2d,
        emissive: 0xdaa493,
        emissiveIntensity: 0.4,
        roughness: 0.25,
      })
    );
    head.position.y = 0.26;
    g.add(head);
    lab.add(g);
    return g;
  });

  // Realistic Civilian Research Quadcopter Drone
  const drone = new THREE.Group();
  drone.position.set(0.05, 1.32, -0.04);
  lab.add(drone);

  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x221419, roughness: 0.38, metalness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x821f2d, roughness: 0.35, metalness: 0.35 });
  const ivoryShellMat = new THREE.MeshStandardMaterial({ color: 0xf7efe8, roughness: 0.3, metalness: 0.12 });

  // Central aerodynamic fuselage
  const body = createRoundedBox(THREE, 0.62, 0.16, 0.86, 0.12, ivoryShellMat, 0.025);
  drone.add(body);
  const topStripe = createRoundedBox(THREE, 0.24, 0.03, 0.64, 0.04, accentMat, 0.008);
  topStripe.position.y = 0.088;
  drone.add(topStripe);

  // Underside optical gimbal camera
  const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 18), carbonMat);
  gimbal.position.set(0, -0.11, 0.2);
  drone.add(gimbal);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: 0x4a0d18, metalness: 0.9, roughness: 0.1 })
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, -0.12, 0.27);
  drone.add(lens);

  // Landing skids
  [-0.24, 0.24].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 10), carbonMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, -0.22, 0);
    drone.add(skid);
    [-0.18, 0.18].forEach((sz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8), carbonMat);
      leg.position.set(sx, -0.13, sz);
      drone.add(leg);
    });
  });

  // 4 Arms + Motors + Spinning Rotors
  const armAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  const rotors = [];
  armAngles.forEach((a) => {
    const armLen = 0.76;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, armLen, 12), carbonMat);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = a;
    arm.position.set(Math.cos(a) * (armLen * 0.5), 0.02, Math.sin(a) * (armLen * 0.5));
    arm.castShadow = true;
    drone.add(arm);

    const mx = Math.cos(a) * armLen;
    const mz = Math.sin(a) * armLen;
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.09, 16), accentMat);
    motor.position.set(mx, 0.06, mz);
    drone.add(motor);

    // Rotor assembly (two slender blades + subtle translucent motion disc)
    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(mx, 0.115, mz);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.008, 0.045), carbonMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.008, 0.56), carbonMat);
    rotorGroup.add(blade1, blade2);

    const blurDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.28, 28),
      new THREE.MeshBasicMaterial({ color: 0x4a0d18, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
    );
    blurDisc.rotation.x = -Math.PI / 2;
    rotorGroup.add(blurDisc);

    drone.add(rotorGroup);
    rotors.push(rotorGroup);
  });

  // Subtle downward optical scan cone beneath drone
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x821f2d,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.05, 24, 1, true), coneMat);
  scanCone.position.set(0, -0.62, 0.12);
  drone.add(scanCone);

  // Subtle edge-only Tet accents preserving research lab credibility
  const liXi = createBaoLiXi(THREE, { scale: 0.68, variant: 1 });
  liXi.position.set(4.15, -0.35, 0.68);
  liXi.rotation.y = -0.38;
  scene.add(liXi);

  const maiBranch = createMaiBranch(THREE, {
    scale: 0.85,
    density: 'minimal',
    swayAmp: 0.022,
    phase: 0.7,
    darkMode: false,
  });
  maiBranch.group.position.set(6.05, 1.65, -0.65);
  maiBranch.group.rotation.set(0.18, -0.12, 0.1);
  scene.add(maiBranch.group);

  const petals = createFloatingPetals(THREE, {
    count: 2,
    bounds: { xMin: 2.6, xMax: 4.6, yMin: -0.2, yMax: 1.9, zMin: -0.8, zMax: 0.6 },
    scale: 0.75,
    seed: 404,
    darkMode: false,
  });
  scene.add(petals.group);

  return {
    scene,
    camera,
    update(t) {
      const ang = t * Math.PI * 2;

      // Smooth seamless hover motion
      drone.position.y = 1.32 + Math.sin(ang) * 0.09;
      drone.position.x = 0.05 + Math.sin(ang) * 0.18;
      drone.rotation.z = -Math.cos(ang) * 0.045;
      drone.rotation.x = Math.sin(ang) * 0.03;

      // Smooth rotor rotation (exact integer revolutions per loop for seamless GIF!)
      rotors.forEach((r, idx) => {
        r.rotation.y = (idx % 2 === 0 ? 1 : -1) * t * Math.PI * 2 * 14;
      });

      // Map layers & pipeline sequence (looping cleanly)
      const layerProg = smoothstep(0.08, 0.34, t) * (1 - smoothstep(0.88, 0.99, t));
      const pipeProg = smoothstep(0.32, 0.78, t) * (1 - smoothstep(0.88, 0.99, t));

      coneMat.opacity = 0.04 + 0.08 * layerProg;
      pins.forEach((p, i) => {
        const s = smoothstep(0.12 + i * 0.06, 0.28 + i * 0.06, t) * (1 - smoothstep(0.88, 0.99, t));
        p.scale.setScalar(Math.max(0.001, s));
      });

      const updatedCanvas = createTopoMapTexture(THREE, layerProg, pipeProg);
      topoTex.image = updatedCanvas;
      topoTex.needsUpdate = true;

      maiBranch.update(t);
      petals.update(t);

      camera.position.x = 1.1 + Math.sin(ang) * 0.14;
      camera.position.y = 2.68 + Math.cos(ang) * 0.06;
      camera.lookAt(0.62, 0.42, 0);

      const activeIdx = t < 0.28 ? 0 : t < 0.48 ? 1 : t < 0.68 ? 2 : t < 0.9 ? 3 : 0;
      pills.forEach((el, i) => {
        const on = i === activeIdx;
        el.style.background = on ? PALETTE.deepBurgundy : 'rgba(74,13,24,0.08)';
        el.style.color = on ? PALETTE.ivory : PALETTE.deepBurgundy;
      });
    },
  };
}
