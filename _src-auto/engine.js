// Alrecar Auto — procedural V8 engine (Three.js). Built in code: cast block,
// finned valve covers, coil packs, intake plenum + runners, chrome headers,
// front accessory drive with belt, oil pan, flywheel, bolt detail.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

export const PARTS = [
  { key: 'block', name: 'Engine block', note: 'Cast aluminium, 90° V8' },
  { key: 'heads', name: 'Cylinder heads', note: 'Skimmed and pressure-tested' },
  { key: 'covers', name: 'Valve covers', note: 'Finned, gasket renewed' },
  { key: 'intake', name: 'Intake plenum', note: 'Eight runners, one throttle' },
  { key: 'front', name: 'Accessory drive', note: 'Pulleys, belt, alternator' },
  { key: 'exhaust', name: 'Exhaust headers', note: 'Four-into-one per bank' },
  { key: 'bottom', name: 'Sump & flywheel', note: 'Oil pan, flywheel, seals' },
];

function grainTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = 150 + Math.random() * 90; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
}

function makeMaterials() {
  const grain = grainTexture();
  return {
    cast: new THREE.MeshPhysicalMaterial({ color: 0xb9bdc2, metalness: 1, roughness: 0.5, roughnessMap: grain, bumpMap: grain, bumpScale: 0.4 }),
    polished: new THREE.MeshPhysicalMaterial({ color: 0xeceef0, metalness: 1, roughness: 0.1, clearcoat: 0.4 }),
    satin: new THREE.MeshPhysicalMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.26 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1c1c1f, metalness: 0.65, roughness: 0.42 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0f0f10, metalness: 0, roughness: 0.9 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xc0181c, metalness: 0.25, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    header: new THREE.MeshPhysicalMaterial({ color: 0xd9d3cc, metalness: 1, roughness: 0.18, iridescence: 0.35, iridescenceIOR: 1.6 }),
  };
}

function tube(points, r, mat, closed = false, seg = 80) {
  const c = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 16, closed), mat);
}
function cyl(r, h, mat, seg = 40) { return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); }
function rbox(w, h, d, r, mat) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat); }

function pulley(r, w, mat, grooves = 5) {
  const pts = [];
  pts.push(new THREE.Vector2(0.01, -w / 2), new THREE.Vector2(r, -w / 2));
  for (let i = 0; i <= grooves * 2; i++) {
    const y = -w / 2 + (w * i) / (grooves * 2);
    pts.push(new THREE.Vector2(i % 2 ? r * 0.94 : r, y));
  }
  pts.push(new THREE.Vector2(r, w / 2), new THREE.Vector2(0.01, w / 2));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat);
  m.rotation.z = Math.PI / 2; // axis along x
  return m;
}

function buildEngine(M) {
  const root = new THREE.Group();
  const g = {};
  for (const p of PARTS) { g[p.key] = new THREE.Group(); g[p.key].name = p.key; root.add(g[p.key]); }

  const bank = Math.PI / 4; // 45° each side of vertical
  const L = 0.62;           // block length along x

  /* block */
  const crank = rbox(L, 0.2, 0.36, 0.03, M.cast); crank.position.set(0, 0.12, 0); g.block.add(crank);
  for (const s of [1, -1]) {
    const b = rbox(L * 0.97, 0.3, 0.16, 0.025, M.cast);
    b.position.set(0, 0.3, 0.13 * s); b.rotation.x = bank * s; g.block.add(b);
    // ribs on the block skirt
    for (let i = 0; i < 5; i++) {
      const rib = rbox(0.012, 0.16, 0.03, 0.004, M.cast);
      rib.position.set(-0.24 + i * 0.12, 0.13, 0.19 * s); g.block.add(rib);
    }
  }
  const valley = rbox(L * 0.9, 0.04, 0.12, 0.01, M.satin); valley.position.set(0, 0.36, 0); g.block.add(valley);

  /* heads + valve covers + coil packs */
  const bolt = new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6);
  for (const s of [1, -1]) {
    const axis = V(0, Math.cos(bank), Math.sin(bank) * s); // bank direction (up/outward)
    const headC = V(0, 0.12, 0).addScaledVector(axis, 0.36);
    const head = rbox(L, 0.09, 0.2, 0.02, M.satin);
    head.position.copy(headC); head.rotation.x = bank * s; g.heads.add(head);

    const coverC = V(0, 0.12, 0).addScaledVector(axis, 0.44);
    const cover = new THREE.Group(); cover.position.copy(coverC); cover.rotation.x = bank * s;
    const base = rbox(L * 0.95, 0.06, 0.18, 0.025, M.polished); cover.add(base);
    for (let i = 0; i < 11; i++) {
      const fin = rbox(0.008, 0.03, 0.15, 0.003, M.polished);
      fin.position.set(-0.26 + i * 0.052, 0.04, 0); cover.add(fin);
    }
    const strip = rbox(L * 0.7, 0.008, 0.03, 0.003, M.red); strip.position.set(0, 0.057, 0.055 * s); cover.add(strip);
    for (let i = 0; i < 4; i++) {
      const coil = cyl(0.022, 0.07, M.dark, 24); coil.position.set(-0.21 + i * 0.14, 0.05, -0.06 * s); cover.add(coil);
      const cap = cyl(0.024, 0.016, M.red, 24); cap.position.set(-0.21 + i * 0.14, 0.088, -0.06 * s); cover.add(cap);
    }
    if (s === 1) { const oc = cyl(0.03, 0.03, M.red, 32); oc.position.set(0.18, 0.05, 0.04); cover.add(oc); }
    g.covers.add(cover);
    for (let i = 0; i < 8; i++) for (const e of [1, -1]) {
      const bm = new THREE.Mesh(bolt, M.dark); bm.position.set(-0.28 + i * 0.08, 0.0, 0.098 * e); cover.add(bm);
    }
  }

  /* intake plenum, runners, throttle body */
  const plenum = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.44, 12, 32), M.polished);
  plenum.rotation.z = Math.PI / 2; plenum.position.set(0, 0.66, 0); g.intake.add(plenum);
  const lid = rbox(0.4, 0.02, 0.1, 0.008, M.dark); lid.position.set(-0.02, 0.735, 0); g.intake.add(lid);
  for (const s of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const x = -0.21 + i * 0.14;
      g.intake.add(tube([V(x, 0.64, 0.03 * s), V(x, 0.66, 0.11 * s), V(x, 0.58, 0.19 * s), V(x, 0.5, 0.2 * s)], 0.022, M.satin, false, 32));
    }
  }
  const tb = cyl(0.06, 0.09, M.polished, 48); tb.rotation.z = Math.PI / 2; tb.position.set(0.33, 0.66, 0); g.intake.add(tb);
  const tbRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 12, 48), M.red); tbRing.rotation.y = Math.PI / 2; tbRing.position.set(0.375, 0.66, 0); g.intake.add(tbRing);
  const bore = cyl(0.045, 0.005, M.rubber, 40); bore.rotation.z = Math.PI / 2; bore.position.set(0.378, 0.66, 0); g.intake.add(bore);

  /* front accessory drive */
  const cover = rbox(0.04, 0.44, 0.3, 0.03, M.cast); cover.position.set(0.33, 0.3, 0); g.front.add(cover);
  const crankP = pulley(0.09, 0.05, M.polished, 6); crankP.position.set(0.37, 0.12, 0); g.front.add(crankP);
  const pumpP = pulley(0.06, 0.04, M.polished, 4); pumpP.position.set(0.37, 0.34, 0); g.front.add(pumpP);
  const alt = cyl(0.065, 0.12, M.satin, 40); alt.rotation.z = Math.PI / 2; alt.position.set(0.32, 0.46, 0.2); g.front.add(alt);
  for (let i = 0; i < 10; i++) { const f = rbox(0.11, 0.006, 0.02, 0.002, M.dark); f.position.set(0.32, 0.46 + Math.sin(i) * 0.0, 0.2); f.rotation.x = (i / 10) * Math.PI; g.front.add(f); }
  const altP = pulley(0.035, 0.035, M.dark, 3); altP.position.set(0.385, 0.46, 0.2); g.front.add(altP);
  const idler = pulley(0.04, 0.03, M.dark, 2); idler.position.set(0.38, 0.4, -0.16); g.front.add(idler);
  // serpentine belt: convex hull around the pulleys (y,z plane)
  const pul = [[0.12, 0, 0.092], [0.34, 0, 0.062], [0.46, 0.2, 0.037], [0.4, -0.16, 0.042]];
  const pts2 = [];
  pul.forEach(([y, z, r]) => { for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts2.push([y + Math.cos(a) * r, z + Math.sin(a) * r]); } });
  pts2.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const p of pts2) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (let i = pts2.length - 1; i >= 0; i--) { const p = pts2[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  const beltCurve = new THREE.CatmullRomCurve3(hull.map(([y, z]) => V(0.37, y, z)), true, 'centripetal');
  g.front.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 240, 0.007, 8, true), M.rubber));
  for (let i = 0; i < 6; i++) { const r = rbox(0.008, 0.36, 0.012, 0.003, M.cast); r.position.set(0.352, 0.3, -0.12 + i * 0.048); g.front.add(r); }

  /* exhaust headers */
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const x = -0.21 + i * 0.14;
      const start = V(x, 0.38, 0.27 * s);
      g.exhaust.add(tube([start, V(x, 0.33, 0.34 * s), V(x + 0.02, 0.18, 0.36 * s), V(-0.02 + i * 0.01, 0.06, 0.33 * s), V(-0.1, -0.02, 0.3 * s)], 0.02, M.header, false, 48));
      const flange = rbox(0.06, 0.06, 0.012, 0.006, M.dark); flange.position.copy(start); flange.rotation.x = bank * s * 0.2; g.exhaust.add(flange);
      pts.push(start);
    }
    const coll = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.14, 32), M.header);
    coll.rotation.z = Math.PI / 2; coll.position.set(-0.17, -0.02, 0.3 * s); g.exhaust.add(coll);
  }

  /* sump, flywheel */
  const sump = rbox(0.56, 0.12, 0.3, 0.03, M.satin); sump.position.set(-0.02, -0.03, 0); g.bottom.add(sump);
  for (let i = 0; i < 7; i++) { const r = rbox(0.01, 0.1, 0.31, 0.003, M.satin); r.position.set(-0.26 + i * 0.08, -0.03, 0); g.bottom.add(r); }
  const fly = cyl(0.15, 0.025, M.satin, 64); fly.rotation.z = Math.PI / 2; fly.position.set(-0.34, 0.14, 0); g.bottom.add(fly);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 8, 96), M.dark); ring.rotation.y = Math.PI / 2; ring.position.set(-0.34, 0.14, 0); g.bottom.add(ring);
  const drain = cyl(0.015, 0.02, M.red, 16); drain.position.set(0.1, -0.095, 0.08); g.bottom.add(drain);

  const explode = {
    block: V(0, 0, 0), heads: V(0, 0.22, 0), covers: V(0, 0.42, 0), intake: V(0, 0.7, 0),
    front: V(0.45, 0, 0), exhaust: V(0, -0.05, 0), bottom: V(0, -0.35, 0),
  };
  const spreadZ = { heads: 0.14, covers: 0.22, exhaust: 0.32 };
  return { root, g, explode, spreadZ };
}

function ringTexture(text) {
  const c = document.createElement('canvas'); c.width = c.height = 2048;
  const x = c.getContext('2d'); const cx = 1024, cy = 1024;
  x.clearRect(0, 0, 2048, 2048);
  x.strokeStyle = 'rgba(150,154,160,0.28)'; x.lineWidth = 3;
  x.beginPath(); x.arc(cx, cy, 980, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(cx, cy, 860, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = '#c8241f'; x.lineWidth = 7;
  x.beginPath(); x.arc(cx, cy, 980, -0.25, 0.55); x.stroke();
  x.strokeStyle = 'rgba(150,154,160,0.85)';
  x.beginPath(); x.arc(cx, cy, 980, Math.PI - 0.3, Math.PI + 0.35); x.stroke();
  x.fillStyle = 'rgba(150,154,160,0.85)';
  x.font = '600 46px "Geist Variable", system-ui, sans-serif';
  const chars = text.split('');
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    const a = i * step;
    x.save(); x.translate(cx + Math.cos(a) * 920, cy + Math.sin(a) * 920); x.rotate(a + Math.PI / 2);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 0, 0); x.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  r.addColorStop(0, 'rgba(0,0,0,0.8)'); r.addColorStop(0.5, 'rgba(0,0,0,0.35)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); return t;
}

export function mountEngine(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.7;

  const M = makeMaterials();
  const eng = buildEngine(M);
  const pivot = new THREE.Group(); pivot.add(eng.root); eng.root.position.y = 0.08;
  scene.add(pivot);
  for (const k in eng.g) eng.g[k].userData.base = eng.g[k].position.clone();

  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: ringTexture(opts.ringText || ' ALRECAR · SERVICE & REPAIR · GELDERMALSEN · RIJNSTRAAT 45 ·'), transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.06; scene.add(ring);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.058; scene.add(sh);
  if (opts.ring === false) ring.visible = false;

  const key = new THREE.DirectionalLight(0xfff3e6, 2.2); key.position.set(-1.6, 2.6, 2.0); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff2a1f, 2.6); rim.position.set(1.8, 1.2, -2.2); scene.add(rim);
  const cursorLight = new THREE.PointLight(0xffffff, 0, 4, 1.6); cursorLight.position.set(0, 1, 1.4); scene.add(cursorLight);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  const target = V(0, 0.3, 0);
  const view = { az: 0.7, el: 0.32, radius: opts.radius || 2.35, shiftX: 0, shiftY: 0 };

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = camera.aspect < 0.8 ? 46 : 30;
    if (view.shiftX || view.shiftY) camera.setViewOffset(w, h, -w * view.shiftX, h * view.shiftY, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);

  /* pointer: hover makes the engine turn to face you and follow the cursor */
  const ptr = { x: 0, y: 0, over: false };
  let spin = 0, faceAmt = 0, dragging = false, lastX = 0, dragOffset = 0;
  const host = opts.pointerTarget || canvas;
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    ptr.over = ptr.x > -1 && ptr.x < 1 && ptr.y > -1 && ptr.y < 1;
    if (dragging) { dragOffset += (e.clientX - lastX) * 0.01; lastX = e.clientX; }
  });
  host.addEventListener('pointerleave', () => { ptr.over = false; });
  if (opts.drag) {
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-grabbing'); });
    const end = () => { dragging = false; canvas.classList.remove('is-grabbing'); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  /* explode + highlight */
  let explodeT = 0, explodeTarget = 0, highlight = null;
  const highlightMats = new Map();
  function setHighlight(key) {
    highlight = key;
    for (const k in eng.g) {
      eng.g[k].traverse((o) => {
        if (!o.isMesh) return;
        if (!highlightMats.has(o)) highlightMats.set(o, o.material);
        const base = highlightMats.get(o);
        if (key && k === key) {
          if (!o.userData.hl) { o.userData.hl = base.clone(); o.userData.hl.emissive = new THREE.Color(0xc8241f); o.userData.hl.emissiveIntensity = 0.35; }
          o.material = o.userData.hl;
        } else o.material = base;
      });
    }
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    // idle spin; on hover ease toward facing the viewer and track the cursor
    faceAmt += ((ptr.over ? 1 : 0) - faceAmt) * Math.min(1, dt * 4);
    if (!reduced && !ptr.over && !dragging) spin += dt * 0.25;
    const idleY = spin + dragOffset;
    const faceY = Math.round(idleY / (Math.PI * 2)) * Math.PI * 2 + dragOffset * 0 + ptr.x * 0.6;
    const targetY = idleY + (faceY - idleY) * faceAmt;
    pivot.rotation.y += (targetY - pivot.rotation.y) * Math.min(1, dt * 6);
    const tx = ptr.over ? ptr.y * 0.18 : 0;
    pivot.rotation.x += (tx - pivot.rotation.x) * Math.min(1, dt * 5);
    // cursor light sweeps the polished parts
    cursorLight.intensity += ((ptr.over ? 9 : 0) - cursorLight.intensity) * Math.min(1, dt * 5);
    cursorLight.position.set(ptr.x * 1.4, 0.7 - ptr.y * 0.6, 1.3);
    // explode
    explodeT += (explodeTarget - explodeT) * Math.min(1, dt * 4);
    const e = ease(clamp01(explodeT));
    for (const k in eng.g) {
      const b = eng.g[k].userData.base, o = eng.explode[k];
      eng.g[k].position.copy(b).addScaledVector(o, e);
    }
    // spread banks sideways
    for (const k in eng.spreadZ) {
      eng.g[k].children.forEach((c) => {
        if (c.userData.z0 === undefined) c.userData.z0 = c.position.z;
        if (c.isInstancedMesh) return;
        const sgn = Math.sign(c.userData.z0) || 0;
        c.position.z = c.userData.z0 + sgn * eng.spreadZ[k] * e;
      });
    }
    const az = view.az, el = view.el, rad = view.radius * (1 + 0.6 * e);
    target.y = 0.3 + 0.22 * e;
    camera.position.set(target.x + rad * Math.cos(el) * Math.sin(az), target.y + rad * Math.sin(el), target.z + rad * Math.cos(el) * Math.cos(az));
    camera.lookAt(target);
    renderer.render(scene, camera);
    if (!announced) { announced = true; document.dispatchEvent(new CustomEvent('alrecar:scene-ready')); }
  }
  let announced = false;
  resize();
  requestAnimationFrame(frame);

  return {
    setExplode(on) { explodeTarget = on ? 1 : 0; },
    setHighlight,
    setShift(x, y) { view.shiftX = x; view.shiftY = y; resize(); },
    view, camera, scene, renderer, pivot, ptr,
    setSpin(v) { spin = v; },
  };
}

export function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
