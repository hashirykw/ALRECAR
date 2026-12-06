// Alrecar Auto — 3D car showroom (licensed CC BY / CC BY-SA models, credited in the footer)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function floorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  r.addColorStop(0, 'rgba(0,0,0,0.85)'); r.addColorStop(0.45, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 3; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#c8241f'; g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 470, 0.2, 1.0); g.stroke();
  return new THREE.CanvasTexture(c);
}

export function mountShowroom(canvas, cars, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2d6, 1.4); rim.position.set(4, 2, -4); scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5), new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.001; scene.add(floor);

  const turntable = new THREE.Group(); scene.add(turntable);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.62, 0);
  const view = { az: 0.85, el: 0.3, radius: 9.2 };
  let fitRadius = 9.2, rotation = 0;

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  let current = null, currentIdx = -1, fade = 1, pending = null, spin = 0, dragOff = 0;

  function prepare(gltf, car) {
    const obj = gltf.scene;
    obj.traverse((o) => {
      if (o.isMesh && o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent;
          if (car.paint && car.paint.names.includes(m.name)) {
            const pt = car.paint; m.color.set(pt.color); m.metalness = pt.metalness ?? 0.35; m.roughness = pt.roughness ?? 0.6;
            if ('clearcoat' in m) { m.clearcoat = pt.clearcoat ?? 0; m.clearcoatRoughness = 0.5; }
            if (m.map && pt.dropMap) m.map = null;
          }
          if (car.mute && car.mute.includes(m.name)) { m.color.set('#1a1b1e'); }
        });
      }
    });
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const s = 4.4 / Math.max(size.x, size.z);
    obj.scale.setScalar(s);
    const box2 = new THREE.Box3().setFromObject(obj);
    const c = box2.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, -box2.min.y, -c.z);
    const wrap = new THREE.Group(); wrap.add(obj);
    return wrap;
  }
  function setOpacity(obj, a) {
    obj.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { const solid = a > 0.995; const t = solid ? !!m.userData.baseTransparent : true; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = (m.userData.baseOpacity ?? 1) * a; m.depthWrite = solid || a > 0.98; }); });
  }
  function load(i) {
    const car = cars[i];
    if (cache.has(car.src)) return Promise.resolve(cache.get(car.src));
    return new Promise((res, rej) => loader.load(car.src, (g) => { const w = prepare(g, car); cache.set(car.src, w); res(w); }, undefined, rej));
  }
  let seq = 0;
  async function show(i) {
    pending = i; const token = ++seq;
    const w = await load(i);
    if (token !== seq) return;                       // a newer request won
    const olds = turntable.children.filter((c) => c !== w);
    if (olds.length) {
      const t0 = performance.now();
      await new Promise((r) => { const step = () => { const k = Math.min(1, (performance.now() - t0) / 200); olds.forEach((o) => setOpacity(o, 1 - k)); if (k < 1) requestAnimationFrame(step); else r(); }; step(); });
    }
    // whatever happened meanwhile, never leave more than one car on the turntable
    turntable.children.filter((c) => c !== w).forEach((o) => { turntable.remove(o); setOpacity(o, 1); });
    if (token !== seq) return;
    if (w.parent !== turntable) { setOpacity(w, 0); turntable.add(w); fade = 0; }
    current = w; currentIdx = i;
    if (opts.onChange) opts.onChange(i);
    const n = (i + 1) % cars.length; if (!cache.has(cars[n].src)) setTimeout(() => load(n).catch(() => {}), 600);
  }

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = camera.aspect < 0.9 ? 34 : 26; camera.updateProjectionMatrix();
    // fit the whole car (≈4.6 m incl. margin) inside the narrower of the two view angles
    const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    fitRadius = Math.max(7.6, (camera.aspect < 0.9 ? 2.75 : 2.4) / Math.tan(Math.min(vHalf * 1.25, hHalf)));
    view.el = camera.aspect < 0.9 ? 0.5 : 0.3;
  }
  new ResizeObserver(resize).observe(canvas);

  let dragging = false, lx = 0, idle = performance.now();
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-grabbing'); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; dragOff += (e.clientX - lx) * 0.008; lx = e.clientX; idle = performance.now(); });
  const end = () => { dragging = false; idle = performance.now(); canvas.classList.remove('is-grabbing'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, last = performance.now(), started = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !started) { started = true; if (pending === null) show(0).catch(() => canvas.dispatchEvent(new CustomEvent('showroom-error'))); }
  }, { rootMargin: '300px' }).observe(canvas);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    if (!opts.controlled && !reduced && !dragging && now - idle > 1500) spin += dt * 0.22;
    turntable.rotation.y += ((opts.controlled ? rotation : spin) + dragOff - turntable.rotation.y) * Math.min(1, dt * 8);
    if (current && fade < 1) { fade = Math.min(1, fade + dt * 2.5); setOpacity(current, fade); }
    view.radius += (fitRadius - view.radius) * Math.min(1, dt * 6);
    camera.position.set(target.x + view.radius * Math.cos(view.el) * Math.sin(view.az), target.y + view.radius * Math.sin(view.el), target.z + view.radius * Math.cos(view.el) * Math.cos(view.az));
    camera.lookAt(target);
    renderer.render(scene, camera);
  }
  resize(); requestAnimationFrame(frame);
  return { setRotation: (r) => { rotation = r; }, current: () => (pending ?? currentIdx), show, next: () => show(((pending ?? currentIdx) + 1) % cars.length), prev: () => show(((pending ?? currentIdx) - 1 + cars.length) % cars.length), view };
}
