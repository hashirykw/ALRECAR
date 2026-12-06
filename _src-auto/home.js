import { mountEngine, webglAvailable } from './engine.js';
import { mountShowroom } from './cars.js';

// matte & satin finishes (no red cars)
const CARS = [
  { src: '/models/car-sports.glb', name: 'Sports coupé', finish: 'Matte graphite', sw: '#3a3d42', paint: { names: ['paint'], color: '#3a3d42', metalness: 0.12, roughness: 0.82 } },
  { src: '/models/car-r8.glb', name: 'Supercar', finish: 'Satin titanium', sw: '#7f858c', paint: { names: ['paint'], color: '#7f858c', metalness: 0.5, roughness: 0.62 } },
  { src: '/models/car-rrs.glb', name: 'Luxury SUV', finish: 'Matte black', sw: '#1a1b1e', paint: { names: ['paint'], color: '#1a1b1e', metalness: 0.08, roughness: 0.86 }, mute: ['M_2023_Land_Rover_Range_Rover_Sport_DarkRed'] },
];

if (webglAvailable()) {
  const stage = document.querySelector('[data-engine-stage]');
  if (stage) {
    mountEngine(stage.querySelector('[data-engine]'), { pointerTarget: stage, drag: false });
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-live')));
  } else document.dispatchEvent(new CustomEvent('alrecar:scene-ready'));

  const section = document.querySelector('[data-sr-section]');
  const sr = document.querySelector('[data-showroom]');
  if (section && sr) {
    const n = sr.querySelector('[data-sr-n]'), name = sr.querySelector('[data-sr-name]'), fin = sr.querySelector('[data-sr-finish]'), sw = sr.querySelector('[data-sr-sw]'), loading = sr.querySelector('[data-sr-loading]');
    const dashes = [...document.querySelectorAll('[data-sr-dashes] span')];
    const room = mountShowroom(sr.querySelector('[data-cars]'), CARS, {
      controlled: true,
      onChange: (i) => {
        loading.hidden = true;
        n.textContent = String(i + 1).padStart(2, '0'); name.textContent = CARS[i].name; fin.textContent = CARS[i].finish; sw.style.setProperty('--sw', CARS[i].sw);
        dashes.forEach((d, k) => d.classList.toggle('is-on', k === i));
      },
    });
    // scroll drives the turntable: each third of the pinned section is one car
    const progress = () => {
      const r = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / total));
    };
    let want = 0, ticking = false;
    const update = () => {
      ticking = false;
      const p = progress();
      const idx = Math.min(CARS.length - 1, Math.floor(p * CARS.length));
      const local = p * CARS.length - idx;                // 0..1 within this car
      room.setRotation(-0.6 + local * Math.PI * 1.1);       // each car turns as you scroll past it
      if (idx !== want) { want = idx; room.show(idx); }
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    const goTo = (i) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const total = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + total * ((i + 0.35) / CARS.length), behavior: 'smooth' });
    };
    document.querySelector('[data-sr-next]').addEventListener('click', () => goTo(Math.min(CARS.length - 1, want + 1)));
    document.querySelector('[data-sr-prev]').addEventListener('click', () => goTo(Math.max(0, want - 1)));
    sr.querySelector('[data-cars]').addEventListener('showroom-error', () => { loading.textContent = 'The 3D car could not load on this device.'; });
  }
} else {
  document.dispatchEvent(new CustomEvent('alrecar:scene-ready'));
}
