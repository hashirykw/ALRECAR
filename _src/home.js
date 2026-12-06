import { mountCart, webglAvailable } from './cart.js';

const stage = document.querySelector('[data-stage]');
const canvas = stage && stage.querySelector('[data-cart]');
if (stage && canvas && webglAvailable()) {
  const mobile = window.matchMedia('(max-width: 760px)');
  const cart = mountCart(canvas, { mode: 'stage', maxDpr: mobile.matches ? 1.5 : 1.75 });
  const frame = () => (mobile.matches ? cart.setShift(0, 0.24) : cart.setShift(0.17, 0.02));
  frame();
  mobile.addEventListener('change', frame);
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-live')));

  const dots = [...stage.querySelectorAll('[data-dots] span')];
  const chapters = stage.querySelectorAll('.chapter').length;
  let ticking = false;
  const update = () => {
    ticking = false;
    const top = stage.getBoundingClientRect().top;
    const units = -top / window.innerHeight;            // 0 = hero, 1..5 = chapters centred
    const p = Math.min(1, Math.max(0, units / chapters));
    cart.setProgress(p);
    const active = Math.round(units) - 1;
    dots.forEach((d, i) => d.classList.toggle('is-on', i === active));
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}
