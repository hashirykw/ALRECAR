import { mountCart, webglAvailable, PLASTIC_COLOURS } from './cart.js';

const view = document.querySelector('[data-view]');
const form = document.querySelector('[data-config-form]');
const state = { cap: 180, colour: 'Signal red', text: 'ALRECAR', lock: true, rack: false };
let cart = null;

if (view && webglAvailable()) {
  cart = mountCart(view.querySelector('[data-cart]'), { mode: 'config', maxDpr: 2 });
  requestAnimationFrame(() => requestAnimationFrame(() => view.classList.add('is-live')));
}

const $$ = (s) => [...form.querySelectorAll(s)];
const summary = form.querySelector('[data-summary]');
const send = form.querySelector('[data-send]');
const capOut = document.querySelector('[data-cap-out]');
const colourOut = form.querySelector('[data-colour-out]');

function render() {
  summary.innerHTML = [
    ['Capacity', `${state.cap} L`], ['Plastic parts', state.colour], ['On the handle', state.text || '—'],
    ['Coin lock', state.lock ? 'Yes' : 'No'], ['Crate rack', state.rack ? 'Yes' : 'No'],
  ].map(([a, b]) => `<dt>${a}</dt><dd>${b.replace(/[<>&]/g, '')}</dd>`).join('');
  capOut.textContent = `${state.cap} L`;
  colourOut.textContent = state.colour;
  send.href = `/contact?topic=quote&cart=${encodeURIComponent(JSON.stringify(state))}`;
}

function radio(group, attr, onPick) {
  const items = $$(`[${attr}]`).filter((b) => group.contains(b));
  items.forEach((b) => {
    b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => {
      const i = items.indexOf(b);
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (d) { e.preventDefault(); const n = items[(i + d + items.length) % items.length]; pick(n); n.focus(); }
    });
  });
  function pick(b) {
    items.forEach((x) => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
    onPick(b.getAttribute(attr));
    render();
  }
}

radio(form.querySelector('.seg'), 'data-cap', (v) => { state.cap = +v; cart && cart.setCapacity(state.cap); });
radio(form.querySelector('.swatches'), 'data-colour', (v) => { state.colour = v; cart && cart.setColour(PLASTIC_COLOURS[v]); });
const text = form.querySelector('#handle-text');
text.addEventListener('input', () => { state.text = text.value.trim(); cart && cart.setHandleText(state.text); render(); });
form.querySelector('[data-lock]').addEventListener('change', (e) => { state.lock = e.target.checked; cart && cart.setLock(state.lock); render(); });
form.querySelector('[data-rack]').addEventListener('change', (e) => { state.rack = e.target.checked; cart && cart.setRack(state.rack); render(); });
form.addEventListener('submit', (e) => e.preventDefault());
render();
