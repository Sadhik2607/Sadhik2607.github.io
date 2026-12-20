// Real-time Three.js PBR 3D Metallic Credit Card Stage
// Features: Beveled 3D physical card geometry, procedural Studio Softbox PMREM environment reflections,
// high-DPI front + back metallic card face textures with roughness maps, mouse drag-to-spin,
// cinematic scenario barrel-roll choreography, and GSAP ScrollTrigger camera integration.

import * as THREE from 'https://esm.sh/three@0.169.0';
import { getCardById } from './catalogue.js?v=wave1';

const CARD_W = 3.42;
const CARD_H = 2.16;
const CARD_D = 0.042;
const CARD_R = 0.16;

// Build rounded-rectangle extruded physical card geometry with chamfered metallic bevel
function createCardGeometry() {
  const shape = new THREE.Shape();
  const x = -CARD_W / 2;
  const y = -CARD_H / 2;
  const w = CARD_W;
  const h = CARD_H;
  const r = CARD_R;

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const extrudeSettings = {
    depth: CARD_D,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 24,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.center();

  // Normalize UVs on front/back faces cleanly to [0..1]
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + CARD_W / 2) / CARD_W, (py + CARD_H / 2) / CARD_H);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// Create procedural HDR Studio Softbox environment for bright Apple-grade metallic reflections
function createStudioEnvironment(renderer, brightStudio = false) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(brightStudio ? 0x1b2028 : 0x090b0e);

  // Overhead studio softbox strip
  const topLight = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topLight.position.set(0, 8, 2.5);
  topLight.rotation.x = Math.PI / 2;
  envScene.add(topLight);

  // Left cool titanium key softbox
  const leftLight = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 12),
    new THREE.MeshBasicMaterial({ color: 0xeff6ff, side: THREE.DoubleSide })
  );
  leftLight.position.set(-10, 2, 5);
  leftLight.rotation.y = Math.PI / 2.5;
  envScene.add(leftLight);

  // Right warm silver studio fill
  const rightLight = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 12),
    new THREE.MeshBasicMaterial({ color: 0xf5f3ee, side: THREE.DoubleSide })
  );
  rightLight.position.set(10, -1, 4);
  rightLight.rotation.y = -Math.PI / 2.4;
  envScene.add(rightLight);

  // Subtle floor bounce
  const bottomRim = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4),
    new THREE.MeshBasicMaterial({ color: brightStudio ? 0x64748b : 0x334155, side: THREE.DoubleSide })
  );
  bottomRim.position.set(0, -7, 3);
  bottomRim.rotation.x = -Math.PI / 2.2;
  envScene.add(bottomRim);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return envRT.texture;
}

// Parse hex stops from card design gradient or fallback palettes
function getCardPalette(card) {
  const palettes = {
    'amex-cobalt': ['#2E3FA8', '#1A2468', '#0D133A', '#8CA3FF'],
    'scotia-passport-vi': ['#222730', '#12151B', '#07080B', '#F43F5E'],
    'wealthsimple-vi': ['#1E4E3E', '#0F2E24', '#061510', '#C4FF4D'],
    'bmo-cashback-we': ['#153866', '#0A1E3A', '#050E1E', '#38BDF8'],
    'td-cashback-vi': ['#0F7A38', '#084D23', '#042611', '#4ADE80'],
    'scotia-momentum-vi': ['#A81D24', '#6E1015', '#36070A', '#FCA5A5'],
    'cibc-dividend-vi': ['#881B32', '#540D1C', '#28050D', '#FBBF24'],
  };
  return palettes[card.id] || ['#1F2937', '#111827', '#06090F', card.design.accent || '#C4FF4D'];
}

// High-DPI Procedural Front Card Texture (1024x648)
function createFrontTexture(card, last4) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 648;
  const ctx = canvas.getContext('2d');
  const [c1, c2, c3, accent] = getCardPalette(card);

  // Diagonal anodized metallic base
  const grad = ctx.createLinearGradient(0, 0, 1024, 648);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.52, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 648);

  // Subtle architectural geometric guilloché arcs
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(820, 560, 140 + i * 38, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Accent luminous edge bloom
  const glow = ctx.createRadialGradient(880, 540, 20, 880, 540, 380);
  glow.addColorStop(0, `${accent}3A`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 648);

  // Fine horizontal brushed titanium grain
  ctx.fillStyle = 'rgba(255,255,255,0.028)';
  for (let y = 0; y < 648; y += 3) {
    ctx.fillRect(0, y, 1024, 1);
  }

  // Issuer label
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(card.issuer.toUpperCase(), 68, 92);

  // Card product name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(card.shortName, 68, 146);

  // FX Pill top right
  const fxText = card.fxFeeRate === 0 ? '0% FX FEE' : card.fxFeeRate*100+'% FX';
  ctx.save();
  ctx.font = '600 21px "JetBrains Mono", monospace';
  const tw = ctx.measureText(fxText).width;
  const px = 956 - tw - 36;
  const py = 58;
  ctx.fillStyle = card.fxFeeRate === 0 ? 'rgba(216,195,158,0.18)' : 'rgba(255,255,255,0.1)';
  ctx.strokeStyle = card.fxFeeRate === 0 ? 'rgba(216,195,158,0.52)' : 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, tw + 36, 44, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = card.fxFeeRate === 0 ? '#F3E5CA' : 'rgba(255,255,255,0.9)';
  ctx.fillText(fxText, px + 18, py + 29);
  ctx.restore();

  // Laser-etched metallic EMV microchip
  const isGold = card.design.chip === 'gold';
  const chipGrad = ctx.createLinearGradient(68, 250, 198, 348);
  chipGrad.addColorStop(0, isGold ? '#F6E6BA' : '#F1F5F9');
  chipGrad.addColorStop(0.5, isGold ? '#C5A04E' : '#94A3B8');
  chipGrad.addColorStop(1, isGold ? '#E5CC89' : '#E2E8F0');
  ctx.save();
  ctx.fillStyle = chipGrad;
  ctx.beginPath();
  ctx.roundRect(68, 252, 132, 98, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.34)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Chip contact lines
  ctx.beginPath();
  ctx.moveTo(68, 286); ctx.lineTo(108, 286);
  ctx.moveTo(160, 286); ctx.lineTo(200, 286);
  ctx.moveTo(68, 318); ctx.lineTo(108, 318);
  ctx.moveTo(160, 318); ctx.lineTo(200, 318);
  ctx.moveTo(114, 252); ctx.lineTo(114, 350);
  ctx.moveTo(154, 252); ctx.lineTo(154, 350);
  ctx.stroke();
  ctx.restore();

  // Contactless NFC arcs
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.58)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let r = 16; r <= 40; r += 12) {
    ctx.beginPath();
    ctx.arc(224, 301, r, -0.58, 0.58);
    ctx.stroke();
  }
  ctx.restore();

  // Embossed masked digits
  ctx.fillStyle = 'rgba(255,255,255,0.84)';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText(`••••  ••••  ••••  ${last4 || card.defaultLast4}`, 68, 466);

  // Bottom metadata + Network emblem
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`CANADA · ${card.annualFee === 0 ? '$0/YR' : `$${card.annualFee}/YR`}`, 68, 566);

  if (card.network === 'mastercard') {
    ctx.fillStyle = 'rgba(235,0,27,0.92)';
    ctx.beginPath(); ctx.arc(888, 554, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(247,158,27,0.9)';
    ctx.beginPath(); ctx.arc(926, 554, 34, 0, Math.PI * 2); ctx.fill();
  } else if (card.network === 'amex') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(824, 522, 132, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 30px "Space Grotesk", sans-serif';
    ctx.fillText('AMEX', 846, 560);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 800 34px "Space Grotesk", sans-serif';
    const lbl = card.networkLabel;
    const lw = ctx.measureText(lbl).width;
    ctx.fillText(lbl, 956 - lw, 566);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// High-DPI Back Face Texture (magnetic stripe + deterministic formula signature)
function createBackTexture(card) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 648;
  const ctx = canvas.getContext('2d');
  const [, c2, c3, accent] = getCardPalette(card);

  const grad = ctx.createLinearGradient(0, 0, 1024, 648);
  grad.addColorStop(0, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 648);

  // Dark anodized magnetic stripe
  ctx.fillStyle = '#07080A';
  ctx.fillRect(0, 74, 1024, 104);

  // Subtle holographic security strip
  const holo = ctx.createLinearGradient(68, 224, 620, 294);
  holo.addColorStop(0, 'rgba(255,255,255,0.12)');
  holo.addColorStop(0.5, `${accent}44`);
  holo.addColorStop(1, 'rgba(255,255,255,0.16)');
  ctx.fillStyle = holo;
  ctx.beginPath();
  ctx.roundRect(68, 226, 620, 64, 10);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('CARD ADVISOR · DETERMINISTIC ENGINE', 92, 266);

  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`ISSUER: ${card.issuer.toUpperCase()}`, 68, 368);
  ctx.fillText(`FX RATE: ${(card.fxFeeRate * 100).toFixed(1)}% · BASE EARN: ${card.baseRate}${card.currencyUnit.toUpperCase()}`, 68, 408);
  ctx.fillText('ZERO BANK LOGINS · ZERO CARD NUMBERS STORED', 68, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export class WebGLCardStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.cardsMap = new Map();
    this.cardGroups = [];
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.drag = { active: false, startX: 0, startY: 0, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0 };
    this.scrollProgress = 0; // 0 = Hero, 1 = Dissection Act II
    this.activeLeaderId = 'amex-cobalt';
    this.orderedIds = ['amex-cobalt', 'scotia-passport-vi', 'wealthsimple-vi'];
    this.isVisible = true;
    this.clock = new THREE.Clock();

    this.initScene();
    this.buildConstellation();
    this.bindEvents();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 9.7);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    // HDR Bright Daylight Studio reflections
    this.envTex = createStudioEnvironment(this.renderer, true);
    this.scene.environment = this.envTex;

    // Clean bright studio 3-point lighting so dark metallic cards pop crisply on white
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4.5, 6, 8);
    this.scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xffffff, 6, 18);
    rimLight.position.set(-4.5, 2.5, 4);
    this.scene.add(rimLight);
    this.rimLight = rimLight;

    const fillLight = new THREE.PointLight(0xdbeafe, 4.5, 16);
    fillLight.position.set(4.5, -3.5, 4);
    this.scene.add(fillLight);

    // Master stage root for scroll & pointer motion
    this.stageRoot = new THREE.Group();
    this.scene.add(this.stageRoot);

    this.cardGeo = createCardGeometry();
  }

  buildConstellation() {
    const ids = ['amex-cobalt', 'scotia-passport-vi', 'wealthsimple-vi'];

    ids.forEach((id) => {
      const card = getCardById(id);
      const group = new THREE.Group();

      const frontTex = createFrontTexture(card, card.defaultLast4);
      const backTex = createBackTexture(card);

      // Edge anodized titanium metal material
      const edgeMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.94,
        roughness: 0.22,
      });

      // Front metallic face
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        metalness: 0.62,
        roughness: 0.26,
        envMapIntensity: 1.35,
      });

      // ExtrudeGeometry uses material index 0 for caps (front/back) and 1 for sides
      const mesh = new THREE.Mesh(this.cardGeo, [frontMat, edgeMat]);
      group.add(mesh);

      // Thin back decal plane flipped 180° so spinning the card 360° reveals the magnetic stripe back!
      const backPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W - 0.04, CARD_H - 0.04),
        new THREE.MeshStandardMaterial({
          map: backTex,
          metalness: 0.58,
          roughness: 0.3,
          envMapIntensity: 1.15,
        })
      );
      backPlane.position.z = -(CARD_D / 2 + 0.0155);
      backPlane.rotation.y = Math.PI;
      group.add(backPlane);

      // Smooth spring target state per card
      const entry = {
        id,
        card,
        group,
        targetPos: new THREE.Vector3(),
        targetRot: new THREE.Euler(),
        targetScale: 1,
        spinOffset: 0,
        targetSpinOffset: 0,
      };
      this.cardsMap.set(id, entry);
      this.cardGroups.push(entry);
      this.stageRoot.add(group);
    });

    this.setRanking(['amex-cobalt', 'scotia-passport-vi', 'wealthsimple-vi'], false);
  }

  // Choreograph 3D spatial ranks + trigger a crisp 360° barrel-roll on the new winner!
  setRanking(orderedIds, spinWinner = true, accentHex = 0xc4ff4d) {
    this.orderedIds = orderedIds;
    const prevLeader = this.activeLeaderId;
    this.activeLeaderId = orderedIds[0];

    if (this.rimLight) {
      this.rimLight.color.setHex(accentHex);
    }

    const isNarrow = window.innerWidth < 960;
    const xBase = isNarrow ? 0 : 1.72;

    const slots = [
      // Rank 0: Hero Crown Front-Center (framed cleanly with breathing room)
      { pos: [xBase, 0.22, 1.05], rot: [0.08, -0.26, -0.04], scale: isNarrow ? 0.84 : 0.94 },
      // Rank 1: Floating Mid-Right Depth
      { pos: [xBase + 1.06, -0.52, -0.55], rot: [0.16, -0.52, 0.14], scale: isNarrow ? 0.68 : 0.76 },
      // Rank 2: Floating Deep-Left Depth
      { pos: [xBase - 1.18, -0.66, -1.25], rot: [-0.08, 0.36, -0.18], scale: isNarrow ? 0.62 : 0.7 },
    ];

    orderedIds.forEach((id, idx) => {
      const entry = this.cardsMap.get(id);
      if (!entry) return;
      const s = slots[idx] || slots[2];
      entry.targetPos.set(s.pos[0], s.pos[1], s.pos[2]);
      entry.targetRot.set(s.rot[0], s.rot[1], s.rot[2]);
      entry.targetScale = s.scale;

      // Barrel roll when a new card takes the crown!
      if (spinWinner && idx === 0 && id !== prevLeader) {
        entry.targetSpinOffset += Math.PI * 2;
      }
    });
  }

  // Drive scroll-scrubbed 3D inspection angle (0..1)
  setScrollInspection(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.canvas.parentElement?.clientWidth || window.innerWidth;
      const h = this.canvas.parentElement?.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      this.setRanking(this.orderedIds, false);
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;

        if (this.drag.active) {
          const dx = e.clientX - this.drag.startX;
          const dy = e.clientY - this.drag.startY;
          this.drag.targetRotY = dx * 0.011;
          this.drag.targetRotX = Math.max(-0.9, Math.min(0.9, dy * 0.008));
        }
      },
      { passive: true }
    );

    const dragZone = document.getElementById('hero-webgl-drag-zone');
    if (dragZone) {
      dragZone.addEventListener('pointerdown', (e) => {
        this.drag.active = true;
        this.drag.startX = e.clientX;
        this.drag.startY = e.clientY;
        dragZone.classList.add('is-dragging');
      });
    }

    window.addEventListener('pointerup', () => {
      if (!this.drag.active) return;
      this.drag.active = false;
      this.drag.targetRotY = 0;
      this.drag.targetRotX = 0;
      document.getElementById('hero-webgl-drag-zone')?.classList.remove('is-dragging');
    });

    const obs = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.01 }
    );
    obs.observe(this.canvas);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.isVisible) return;

    const t = this.clock.getElapsedTime();

    // Smooth pointer parallax
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.07;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.07;

    // Smooth drag-to-spin spring
    this.drag.rotY += (this.drag.targetRotY - this.drag.rotY) * 0.1;
    this.drag.rotX += (this.drag.targetRotX - this.drag.rotX) * 0.1;

    // Animate each physical card toward its 3D constellation slot
    this.cardGroups.forEach((entry, i) => {
      const floatY = Math.sin(t * 1.15 + i * 1.9) * 0.08;
      const floatRot = Math.cos(t * 0.85 + i * 1.4) * 0.03;
      const isLeader = entry.id === this.activeLeaderId;

      entry.spinOffset += (entry.targetSpinOffset - entry.spinOffset) * 0.085;

      // Smooth lerp position
      entry.group.position.x += (entry.targetPos.x - entry.group.position.x) * 0.09;
      entry.group.position.y += (entry.targetPos.y + floatY - entry.group.position.y) * 0.09;
      entry.group.position.z += (entry.targetPos.z - entry.group.position.z) * 0.09;

      // Smooth lerp scale
      const s = entry.group.scale.x + (entry.targetScale - entry.group.scale.x) * 0.09;
      entry.group.scale.setScalar(s);

      // Interactive pointer + drag + barrel-roll rotation
      const extraY = isLeader ? this.drag.rotY + this.pointer.x * 0.24 : this.pointer.x * 0.12;
      const extraX = isLeader ? this.drag.rotX - this.pointer.y * 0.18 : -this.pointer.y * 0.08;

      const targetRX = entry.targetRot.x + extraX + floatRot;
      const targetRY = entry.targetRot.y + extraY + entry.spinOffset;
      const targetRZ = entry.targetRot.z;

      entry.group.rotation.x += (targetRX - entry.group.rotation.x) * 0.1;
      entry.group.rotation.y += (targetRY - entry.group.rotation.y) * 0.1;
      entry.group.rotation.z += (targetRZ - entry.group.rotation.z) * 0.1;
    });

    this.renderer.render(this.scene, this.camera);
  }
}

// Secondary Single-Card 3D Teardown Inspector for Act II (Scroll-Scrubbed Hardware Dissection!)
export class WebGLTeardownCard {
  constructor(canvas) {
    this.canvas = canvas;
    this.progress = 0;
    this.isVisible = true;
    this.clock = new THREE.Clock();

    this.scene = new THREE.Scene();
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 520;
    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 6.2);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.3;

    this.scene.environment = createStudioEnvironment(this.renderer);

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 5, 6);
    this.scene.add(key);

    const accent = new THREE.PointLight(0xe8d9be, 8.5, 14);
    accent.position.set(-3.5, 2, 3);
    this.scene.add(accent);

    // Exploded optical assembly group
    this.assembly = new THREE.Group();
    this.scene.add(this.assembly);

    const card = getCardById('scotia-passport-vi');
    const geo = createCardGeometry();
    const frontMat = new THREE.MeshStandardMaterial({
      map: createFrontTexture(card, '7812'),
      metalness: 0.65,
      roughness: 0.24,
      envMapIntensity: 1.4,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xd8c5a0,
      metalness: 0.94,
      roughness: 0.18,
    });

    this.cardMesh = new THREE.Mesh(geo, [frontMat, edgeMat]);
    this.assembly.add(this.cardMesh);

    const backPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_W - 0.04, CARD_H - 0.04),
      new THREE.MeshStandardMaterial({
        map: createBackTexture(card),
        metalness: 0.55,
        roughness: 0.3,
      })
    );
    backPlane.position.z = -(CARD_D / 2 + 0.0155);
    backPlane.rotation.y = Math.PI;
    this.cardMesh.add(backPlane);

    // Floating optical precision wireframe plane (brushed champagne-platinum)
    this.shieldPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_W + 0.26, CARD_H + 0.26, 12, 8),
      new THREE.MeshBasicMaterial({
        color: 0xd8c5a0,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      })
    );
    this.assembly.add(this.shieldPlane);

    // Precision orbital ring around the hardware card
    this.orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.38, 0.008, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 })
    );
    this.orbitRing.rotation.x = Math.PI / 2.6;
    this.assembly.add(this.orbitRing);

    window.addEventListener('resize', () => {
      const nw = this.canvas.parentElement?.clientWidth || 640;
      const nh = this.canvas.parentElement?.clientHeight || 520;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh, false);
    });

    const obs = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.01 }
    );
    obs.observe(canvas);

    this.animate();
  }

  setProgress(p) {
    this.progress = Math.max(0, Math.min(1, p));
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.isVisible) return;

    const t = this.clock.getElapsedTime();
    const p = this.progress;

    // Smoothly scrub a dramatic 360° hardware inspection + optical layer explosion
    const targetRotY = -0.35 + p * Math.PI * 2.15;
    const targetRotX = 0.16 + Math.sin(p * Math.PI * 2) * 0.24;
    const explodeZ = Math.sin(p * Math.PI) * 0.72;

    this.assembly.rotation.y += (targetRotY - this.assembly.rotation.y) * 0.1;
    this.assembly.rotation.x += (targetRotX - this.assembly.rotation.x) * 0.1;
    this.assembly.position.y = Math.sin(t * 1.1) * 0.06;

    this.shieldPlane.position.z += (explodeZ - this.shieldPlane.position.z) * 0.12;
    this.shieldPlane.material.opacity = 0.06 + Math.sin(p * Math.PI) * 0.22;

    this.orbitRing.rotation.z = t * 0.25 + p * 2.5;

    this.renderer.render(this.scene, this.camera);
  }
}
