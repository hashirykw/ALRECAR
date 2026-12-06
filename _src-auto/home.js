import { mountEngine, webglAvailable } from './engine.js';
import { mountShowroom } from './cars.js';

const CARS = [
  { src: '/models/car-sports.glb', name: 'Sports coupé', finish: 'Matte graphite', sw: '#3b3e43', paint: { names: ['paint'], color: '#3b3e43', metalness: 0.3, roughness: 0.62 } },
  { src: '/models/car-r8.glb', name: 'Supercar', finish: 'Satin titanium', sw: '#aeb2b8', paint: { names: ['paint'], color: '#aeb2b8', metalness: 0.85, roughness: 0.36 } },
  { src: '/models/car-rrs.glb', name: 'Luxury SUV', finish: 'Matte black', sw: '#18191c', paint: { names: ['paint'], color: '#18191c', metalness: 0.25, roughness: 0.66 }, mute: ['M_2023_Land_Rover_Range_Rover_Sport_DarkRed'] },
];

if (webglAvailable()) {
  const stage = document.querySelector('[data-engine-stage]');
  if (stage) {
    const eng = mountEngine(stage.querySelector('[data-engine]'), { pointerTarget: stage, drag: false });
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-live')));
    void eng;
  }
  const sr = document.querySelector('[data-showroom]');
  if (sr) {
    const n = sr.querySelector('[data-sr-n]'), name = sr.querySelector('[data-sr-name]'), fin = sr.querySelector('[data-sr-finish]'), sw = sr.querySelector('[data-sr-sw]'), loading = sr.querySelector('[data-sr-loading]');
    const dashes = [...document.querySelectorAll('[data-sr-dashes] span')];
    const room = mountShowroom(sr.querySelector('[data-cars]'), CARS, {
      onChange: (i) => {
        loading.hidden = true;
        n.textContent = String(i + 1).padStart(2, '0'); name.textContent = CARS[i].name; fin.textContent = CARS[i].finish; sw.style.setProperty('--sw', CARS[i].sw);
        dashes.forEach((d, k) => d.classList.toggle('is-on', k === i));
      },
    });
    document.querySelector('[data-sr-next]').addEventListener('click', () => room.next());
    document.querySelector('[data-sr-prev]').addEventListener('click', () => room.prev());
    sr.querySelector('[data-cars]').addEventListener('showroom-error', () => { loading.textContent = 'The 3D car could not load on this device.'; });
  }
}
