import { mountEngine } from './engine.js';
const q = new URLSearchParams(location.search);
window.eng = mountEngine(document.getElementById('c'), { maxDpr: 1, ring: q.get('ring') !== '0', radius: +(q.get('r') || 2.35) });
window.eng.setSpin(+(q.get('spin') || 0));
if (q.get('explode')) window.eng.setExplode(true);
