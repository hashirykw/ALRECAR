// Alrecar — procedural shopping cart (Three.js)
// Built entirely in code: chrome wire basket, nesting chassis, castors,
// plastic parts in configurable colours, coin lock, logo-on-handle decal.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => a.clone().lerp(b, t);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export const PLASTIC_COLOURS = {
  'Signal red': '#c21d1f',
  'Carbon': '#232120',
  'Ivory': '#e9e2d3',
  'Harbour blue': '#1f4f8f',
  'Forest': '#1f5a3a',
  'Amber': '#e3a21a',
};

/* ---------- wire helper: every straight wire is one instance ---------- */
class Wires {
  constructor() { this.s = []; }
  seg(a, b, r) { this.s.push([a, b, r]); }
  loop(pts, r) { for (let i = 0; i < pts.length; i++) this.seg(pts[i], pts[(i + 1) % pts.length], r); }
  // grid across quad (a,b,c,d) = (top-left, top-right, bottom-right, bottom-left)
  quad(a, b, c, d, nU, nV, r) {
    for (let i = 1; i < nU; i++) {
      const t = i / nU;
      this.seg(lerpV(a, b, t), lerpV(d, c, t), r);
    }
    for (let j = 1; j < nV; j++) {
      const t = j / nV;
      this.seg(lerpV(d, a, t), lerpV(c, b, t), r);
    }
  }
  mesh(material) {
    const geo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
    const m = new THREE.InstancedMesh(geo, material, this.s.length);
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
    const dir = new THREE.Vector3(), mid = new THREE.Vector3(), sc = new THREE.Vector3();
    this.s.forEach(([a, b, r], i) => {
      dir.subVectors(b, a); const len = dir.length(); dir.normalize();
      q.setFromUnitVectors(up, dir);
      mid.addVectors(a, b).multiplyScalar(0.5);
      sc.set(r, len + r * 1.2, r);
      mat.compose(mid, q, sc);
      m.setMatrixAt(i, mat);
    });
    m.instanceMatrix.needsUpdate = true;
    return m;
  }
}

function tube(points, r, material, seg = 96) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 14, false), material);
}

function contactShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.75)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.38)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- the cart ---------- */
function buildCart(mats) {
  const root = new THREE.Group();
  const parts = {};

  // Basket geometry (180 L reference size)
  const TBp = V(0.40, 0.97, 0.29), TBn = V(0.40, 0.97, -0.29);
  const TFp = V(-0.52, 0.95, 0.26), TFn = V(-0.52, 0.95, -0.26);
  const BBp = V(0.15, 0.51, 0.225), BBn = V(0.15, 0.51, -0.225);
  const BFp = V(-0.46, 0.53, 0.205), BFn = V(-0.46, 0.53, -0.205);

  /* 1 — chassis + castors */
  const chassis = new THREE.Group();
  const RBp = V(0.36, 0.16, 0.25), RBn = V(0.36, 0.16, -0.25);
  const RFp = V(-0.49, 0.16, 0.17), RFn = V(-0.49, 0.16, -0.17);
  for (const s of [1, -1]) {
    // rear upright sweeping into the handle
    chassis.add(tube([
      V(-0.49, 0.16, 0.17 * s), V(-0.05, 0.16, 0.215 * s), V(0.36, 0.16, 0.25 * s),
      V(0.39, 0.42, 0.262 * s), V(0.44, 0.78, 0.275 * s), V(0.50, 1.0, 0.28 * s),
      V(0.555, 1.075, 0.275 * s), V(0.60, 1.09, 0.262 * s),
    ], 0.0155, mats.chrome, 160));
    // front strut up to the basket floor
    chassis.add(tube([V(-0.485, 0.16, 0.17 * s), V(-0.47, 0.36, 0.19 * s), V(-0.46, 0.53, 0.205 * s)], 0.011, mats.chrome, 32));
    // rear basket bracket
    chassis.add(tube([V(0.15, 0.51, 0.225 * s), V(0.30, 0.52, 0.255 * s), V(0.405, 0.56, 0.266 * s)], 0.009, mats.chrome, 24));
  }
  chassis.add(tube([RFp.clone(), V(-0.495, 0.16, 0), RFn.clone()], 0.0155, mats.chrome, 24));
  // lower tray
  const tw = new Wires();
  const tA = V(-0.42, 0.2, 0.165), tB = V(0.22, 0.2, 0.2), tC = V(0.22, 0.2, -0.2), tD = V(-0.42, 0.2, -0.165);
  tw.loop([tA, tB, tC, tD], 0.0075);
  tw.quad(tA, tB, tC, tD, 3, 9, 0.0042);
  for (const p of [tA, tB, tC, tD]) tw.seg(p, V(p.x, 0.16, p.z * 1.08), 0.006);
  chassis.add(tw.mesh(mats.chrome));
  parts.chassis = chassis;

  const wheels = new THREE.Group();
  const castorAt = (x, z) => {
    const c = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.07), mats.darkMetal);
    plate.position.y = 0.148; c.add(plate);
    for (const s of [1, -1]) {
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.095, 0.006), mats.darkMetal);
      fork.position.set(-0.006, 0.1, 0.026 * s); c.add(fork);
    }
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.034, 40), mats.rubber);
    tyre.rotation.x = Math.PI / 2; tyre.position.set(-0.012, 0.064, 0); c.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.038, 32), mats.plastic);
    hub.rotation.x = Math.PI / 2; hub.position.copy(tyre.position); c.add(hub);
    c.position.set(x, 0, z);
    wheels.add(c);
  };
  castorAt(0.36, 0.25); castorAt(0.36, -0.25); castorAt(-0.49, 0.17); castorAt(-0.49, -0.17);
  parts.wheels = wheels;

  /* 2 — wire basket (walls, floor, rims) */
  const basket = new THREE.Group();
  const bw = new Wires();
  bw.loop([TFp, TBp, TBn, TFn], 0.0105);
  bw.loop([BFp, BBp, BBn, BFn], 0.008);
  bw.seg(TFp, BFp, 0.0085); bw.seg(TFn, BFn, 0.0085);
  bw.seg(TBp, BBp, 0.0085); bw.seg(TBn, BBn, 0.0085);
  bw.quad(TFp, TBp, BBp, BFp, 22, 6, 0.0034);         // side +z
  bw.quad(TFn, TBn, BBn, BFn, 22, 6, 0.0034);         // side -z
  bw.quad(TFn, TFp, BFp, BFn, 12, 6, 0.0034);         // front
  bw.quad(BFp, BBp, BBn, BFn, 14, 10, 0.0034);        // floor
  // stiffening rib along the sides
  bw.seg(lerpV(TFp, BFp, 0.5), lerpV(TBp, BBp, 0.5), 0.0065);
  bw.seg(lerpV(TFn, BFn, 0.5), lerpV(TBn, BBn, 0.5), 0.0065);
  basket.add(bw.mesh(mats.chrome));
  parts.basket = basket;

  /* 3 — nesting rear flap with child seat */
  const flap = new THREE.Group();
  const fw = new Wires();
  const fo = V(0.012, 0, 0);
  const fTp = TBp.clone().add(fo), fTn = TBn.clone().add(fo), fBp = BBp.clone().add(fo), fBn = BBn.clone().add(fo);
  fw.loop([fTp, fTn, fBn, fBp], 0.0075);
  fw.quad(fTn, fTp, fBp, fBn, 12, 7, 0.0032);
  flap.add(fw.mesh(mats.chrome));
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.16, 0.44), mats.plastic);
  const sc = lerpV(TBp, BBp, 0.2); sc.z = 0; sc.x += 0.03;
  seat.position.copy(sc); seat.rotation.z = -0.473;
  flap.add(seat);
  parts.flap = flap;

  /* 4 — handle, coin lock, logo decal */
  const handle = new THREE.Group();
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.53, 40), mats.plastic);
  grip.rotation.x = Math.PI / 2; grip.position.set(0.60, 1.09, 0);
  handle.add(grip);
  for (const s of [1, -1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.0265, 0.03, 32), mats.darkMetal);
    cap.rotation.x = Math.PI / 2; cap.position.set(0.60, 1.09, 0.262 * s);
    handle.add(cap);
  }
  const lock = new THREE.Group();
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.13), mats.plastic);
  housing.position.set(0.585, 1.078, 0);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.034, 0.008), mats.rubber);
  slot.position.set(0.6235, 1.084, 0.03);
  const keyPlate = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.03, 0.05), mats.chrome);
  keyPlate.position.set(0.6235, 1.068, -0.025);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 8, 24), mats.chrome);
  chain.position.set(0.55, 1.05, 0); chain.rotation.y = Math.PI / 2;
  lock.add(housing, slot, keyPlate, chain);
  handle.add(lock);
  parts.lock = lock;

  // logo decal (canvas texture)
  const decalCanvas = document.createElement('canvas'); decalCanvas.width = 1024; decalCanvas.height = 96;
  const decalTex = new THREE.CanvasTexture(decalCanvas);
  decalTex.colorSpace = THREE.SRGBColorSpace; decalTex.anisotropy = 8;
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, transparent: true, roughness: 0.4, metalness: 0, depthWrite: false });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.026), decalMat);
  handle.add(decal);
  parts.handle = handle;
  parts.decal = { mesh: decal, canvas: decalCanvas, tex: decalTex };

  /* 5 — plastics: front bumper + corner guards */
  const plastics = new THREE.Group();
  const bumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.44, 8, 24), mats.plastic);
  bumper.rotation.x = Math.PI / 2; bumper.position.set(-0.528, 0.95, 0);
  plastics.add(bumper);
  for (const p of [TFp, TFn, TBp, TBn]) {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), mats.plastic);
    g.scale.set(1, 0.8, 1); g.position.copy(p); plastics.add(g);
  }
  // nose guard on the base
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.3, 8, 24), mats.plastic);
  nose.rotation.x = Math.PI / 2; nose.position.set(-0.505, 0.16, 0);
  plastics.add(nose);
  parts.plastics = plastics;

  /* crate rack option (on the lower tray) */
  const rack = new THREE.Group();
  const rw = new Wires();
  const ry = 0.33;
  const rA = V(-0.40, ry, 0.16), rB = V(0.18, ry, 0.19), rC = V(0.18, ry, -0.19), rD = V(-0.40, ry, -0.16);
  rw.loop([rA, rB, rC, rD], 0.006);
  for (const p of [rA, rB, rC, rD]) rw.seg(p, V(p.x, 0.2, p.z), 0.006);
  rw.seg(lerpV(rA, rB, 0.5), V(lerpV(rA, rB, 0.5).x, 0.2, lerpV(rA, rB, 0.5).z), 0.0045);
  rw.seg(lerpV(rD, rC, 0.5), V(lerpV(rD, rC, 0.5).x, 0.2, lerpV(rD, rC, 0.5).z), 0.0045);
  rack.add(rw.mesh(mats.chrome));
  rack.visible = false;
  parts.rack = rack;

  const order = ['wheels', 'chassis', 'basket', 'flap', 'handle', 'plastics'];
  for (const k of order) root.add(parts[k]);
  chassis.add(rack);

  // exploded offsets (position, rotation) per group
  const explode = {
    wheels:   { p: V(0, -0.14, 0),     r: V(0, 0, 0) },
    chassis:  { p: V(0, -0.24, 0),     r: V(0, 0, 0.0) },
    basket:   { p: V(-0.08, 0.34, 0),  r: V(0, 0.0, -0.12) },
    flap:     { p: V(0.36, 0.2, 0.12), r: V(0, 0, -0.45) },
    handle:   { p: V(0.22, 0.3, 0),    r: V(0.0, 0.0, 0.28) },
    plastics: { p: V(-0.34, 0.22, 0),  r: V(0, 0.0, 0.18) },
  };
  for (const k of order) parts[k].userData.base = { p: parts[k].position.clone(), r: parts[k].rotation.clone() };

  return { root, parts, order, explode };
}

/* ---------- public mount ---------- */
export function mountCart(canvas, opts = {}) {
  const mode = opts.mode || 'stage';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.62;

  const mats = {
    chrome: new THREE.MeshPhysicalMaterial({ color: 0xd4cfc9, metalness: 1, roughness: 0.15 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x2b2725, metalness: 0.75, roughness: 0.38 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x141212, metalness: 0, roughness: 0.88 }),
    plastic: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(PLASTIC_COLOURS['Signal red']), metalness: 0, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22 }),
  };

  const key = new THREE.DirectionalLight(0xfff1e2, 2.1); key.position.set(-2.4, 3.2, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff3326, 2.0); rim.position.set(2.6, 1.4, -2.2); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe7d1, 0.5); fill.position.set(2, 0.6, 3); scene.add(fill);

  const cart = buildCart(mats);
  const world = new THREE.Group();
  world.add(cart.root);
  cart.root.position.set(0.04, 0, 0);
  scene.add(world);
  const rowClones = [];
  if (opts.row) {
    for (let i = 1; i < opts.row; i++) {
      const c = cart.root.clone(true);
      c.position.x = cart.root.position.x - i * (opts.rowGap || 0.3);
      c.traverse((o) => { if (o.material === cart.parts.decal.mesh.material) o.visible = false; });
      world.add(c);
      rowClones.push(c);
    }
  }

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.05), new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002;
  world.add(shadow);
  rowClones.forEach((c) => { const sh = shadow.clone(); sh.position.x = c.position.x; world.add(sh); });

  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
  const target = V(0, 0.55, 0);
  const view = { az: -0.95, el: 0.3, radius: 3.55, dragAz: 0, dragEl: 0, shiftX: 0, shiftY: 0 };

  /* ----- handle text ----- */
  let handleText = opts.handleText ?? 'ALRECAR';
  let lockOn = true;
  function drawDecal() {
    const { canvas: c, tex, mesh } = cart.parts.decal;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const txt = (handleText || '').toUpperCase().slice(0, 16);
    const col = mats.plastic.color.getHSL({}).l > 0.6 ? '#1c1917' : '#f3ede2';
    g.fillStyle = col;
    g.font = '600 64px "Geist Variable", "Geist", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '10px';
    g.fillText(txt, c.width / 2, c.height / 2 + 4);
    tex.needsUpdate = true;
    // position along the grip (avoid the coin lock)
    const width = lockOn ? 0.17 : 0.3;
    const zc = lockOn ? -0.15 : 0;
    mesh.scale.set(width, 1, 1);
    const n = V(0.54, 0.84, 0).normalize();
    mesh.position.set(0.60, 1.09, zc).addScaledVector(n, 0.0252);
    mesh.lookAt(mesh.position.clone().add(n));
    mesh.visible = txt.length > 0;
  }

  /* ----- state setters ----- */
  let progress = 0, progressTarget = 0;
  let colourOverride = null;
  const api = {
    setProgress(p) { progressTarget = clamp01(p); },
    setColour(hex) { mats.plastic.color.set(hex); drawDecal(); requestRender(); },
    setLock(on) { lockOn = on; cart.parts.lock.visible = on; drawDecal(); requestRender(); },
    setRack(on) { cart.parts.rack.visible = on; requestRender(); },
    setCapacity(litres) { capTarget = Math.cbrt(litres / 180); requestRender(); },
    setHandleText(t) { handleText = t; drawDecal(); requestRender(); },
    setShift(x, y) { view.shiftX = x; view.shiftY = y; resize(); },
    render: () => renderFrame(performance.now()),
    dispose() { running = false; renderer.dispose(); },
  };
  let capScale = 1, capTarget = 1;

  /* ----- sizing ----- */
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (view.shiftX || view.shiftY) camera.setViewOffset(w, h, -w * view.shiftX, h * view.shiftY, w, h);
    else camera.clearViewOffset();
    // keep the cart framed on tall/narrow screens
    camera.fov = camera.aspect < 0.8 ? 60 : 28;
    camera.updateProjectionMatrix();
    requestRender();
  }
  new ResizeObserver(resize).observe(canvas);

  /* ----- pointer drag (orbit) ----- */
  const interactive = opts.interactive !== false;
  let dragging = false, lastX = 0, lastY = 0, idleSince = performance.now();
  if (interactive) {
    canvas.style.touchAction = mode === 'config' ? 'none' : 'pan-y';
    canvas.addEventListener('pointerdown', (e) => {
      if (mode === 'stage' && e.pointerType === 'touch') return;
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-grabbing');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      view.dragAz -= (e.clientX - lastX) * 0.008;
      view.dragEl = Math.max(-0.22, Math.min(0.5, view.dragEl + (e.clientY - lastY) * 0.004));
      lastX = e.clientX; lastY = e.clientY; idleSince = performance.now();
      requestRender();
    });
    const end = () => { dragging = false; canvas.classList.remove('is-grabbing'); idleSince = performance.now(); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  /* ----- per-frame ----- */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cycle = Object.values(PLASTIC_COLOURS);
  const tmpColour = new THREE.Color();
  const baseRed = new THREE.Color(PLASTIC_COLOURS['Signal red']);

  function applyStage(p) {
    // explode between 0.10 and 0.20, then each chapter brings one set home
    const ex = easeInOut(clamp01((p - 0.015) / 0.085));
    const chapters = [['wheels', 'chassis'], ['basket'], ['flap'], ['handle'], ['plastics']];
    chapters.forEach((keys, i) => {
      const start = 0.1 + i * 0.19, dur = 0.12;
      const home = easeOut(clamp01((p - start) / dur));
      const k = ex * (1 - home);
      keys.forEach((key, j) => {
        const g = cart.parts[key], b = g.userData.base, o = cart.explode[key];
        const kk = key === 'wheels' ? clamp01(k * 1.0) : k;
        g.position.copy(b.p).addScaledVector(o.p, kk);
        g.rotation.set(b.r.x + o.r.x * kk, b.r.y + o.r.y * kk, b.r.z + o.r.z * kk);
        void j;
      });
    });
    // chapter 5: plastics cycle through the colour range, then settle on red
    const c5 = clamp01((p - 0.84) / 0.15);
    if (c5 > 0 && c5 < 1 && !colourOverride) {
      const f = c5 * (cycle.length - 1);
      const i = Math.floor(f), t = f - i;
      tmpColour.set(cycle[i]).lerp(new THREE.Color(cycle[Math.min(i + 1, cycle.length - 1)]), t);
      if (c5 > 0.85) tmpColour.lerp(baseRed, (c5 - 0.85) / 0.15);
      mats.plastic.color.copy(tmpColour);
    } else if (!colourOverride) {
      mats.plastic.color.copy(baseRed);
    }
    view.az = -0.95 + p * 1.9;
    view.el = 0.3 - Math.sin(p * Math.PI) * 0.1;
    view.radius = 3.55 + Math.sin(clamp01((p - 0.02) / 0.96) * Math.PI) * 0.7;
  }

  let running = true, needsRender = true, visible = true, lastT = performance.now();
  function requestRender() { needsRender = true; }

  function renderFrame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (mode === 'stage') {
      progress += (progressTarget - progress) * (reduced ? 1 : Math.min(1, dt * 7));
      applyStage(progress);
      // gentle idle drift in the hero
      if (!dragging && !reduced) view.dragAz += dt * 0.05 * (progress < 0.1 ? 1 : 0);
    } else {
      if (opts.autoRotate !== false && !dragging && !reduced && now - idleSince > 2500) view.dragAz += dt * 0.18;
      capScale += (capTarget - capScale) * Math.min(1, dt * 6);
      cart.root.scale.setScalar(capScale);
    }
    const az = view.az + view.dragAz, el = view.el + view.dragEl;
    camera.position.set(
      target.x + view.radius * Math.cos(el) * Math.sin(az),
      target.y + view.radius * Math.sin(el),
      target.z + view.radius * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
    needsRender = false;
  }

  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!visible || document.hidden) { lastT = now; return; }
    const moving = mode === 'stage' ? Math.abs(progressTarget - progress) > 1e-4 || !reduced : true;
    if (moving || needsRender) renderFrame(now);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '120px' }).observe(canvas);

  drawDecal();
  if (document.fonts && document.fonts.load) document.fonts.load('600 64px "Geist Variable"').then(drawDecal).catch(() => {});
  resize();
  renderFrame(performance.now());
  canvas.dataset.ready = '1';
  requestAnimationFrame(loop);
  api.mats = mats; api.view = view; api.target = target; api.camera = camera; api.renderer = renderer; api.scene = scene;
  return api;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}
