import { mountCart } from './cart.js';
const q = new URLSearchParams(location.search);
const c = document.getElementById('c');
const row = +(q.get('row') || 0);
window.cart = mountCart(c, { mode: q.get('mode') || 'stage', interactive: false, autoRotate: false, maxDpr: +(q.get('dpr') || 1), row, rowGap: +(q.get('gap') || 0.3) });
window.cart.setShift(+(q.get('sx') || 0), +(q.get('sy') || 0));
window.cart.setProgress(0);
if (q.get('az')) { window.cart.view.az = +q.get('az'); window.cart.view.el = +q.get('el'); window.cart.view.radius = +q.get('r'); }
if (q.get('tx')) { window.cart.target.set(+q.get('tx'), +q.get('ty'), 0); }
if (q.get('fov')) { window.cart.camera.fov = +q.get('fov'); }
window.cart.render();
