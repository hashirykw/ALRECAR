import { mountEngine, webglAvailable } from './engine.js';
const view = document.querySelector('[data-lab-view]');
if (view && webglAvailable()) {
  const eng = mountEngine(view.querySelector('[data-engine]'), { drag: true, radius: 2.6 });
  requestAnimationFrame(() => requestAnimationFrame(() => view.classList.add('is-live')));
  const label = view.querySelector('[data-lab-part]');
  const buttons = [...document.querySelectorAll('[data-part]')];
  let pinned = null;
  const show = (key, btn) => { eng.setHighlight(key); label.textContent = key && btn ? btn.querySelector('strong').textContent + ' · ' + btn.querySelector('small').textContent : 'Hover a part in the list'; };
  buttons.forEach((b) => {
    b.addEventListener('mouseenter', () => { if (!pinned) show(b.dataset.part, b); });
    b.addEventListener('mouseleave', () => { if (!pinned) show(null); });
    b.addEventListener('focus', () => { if (!pinned) show(b.dataset.part, b); });
    b.addEventListener('click', () => {
      const on = pinned !== b.dataset.part; pinned = on ? b.dataset.part : null;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(on && x === b)));
      show(pinned, on ? b : null);
    });
  });
  document.querySelector('[data-explode]').addEventListener('change', (e) => eng.setExplode(e.target.checked));
}
