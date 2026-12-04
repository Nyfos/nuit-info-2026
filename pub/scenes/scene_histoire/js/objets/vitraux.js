/* 5. Vitraux photovoltaïques (panneau lumineux sur le mur du fond) */
import * as THREE from 'three';
import { M, N, GOLD, box, plan, add, tex, ecran } from '../outils.js';

export default {
  cle: 'vitraux', place: [.6, 1.85, -2.88], vue: { cy: 1.95, h: 1.9, d: 3.2, a: 0 },
  construire(){
    const g = new THREE.Group(), pal = ['#e8453c', '#f2a93b', '#3b8ad9', '#35b27a', '#9b59d0', '#f7e04a'];
    const verre = tex(256, 400, (c, w, h) => {
      c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .4); c.quadraticCurveTo(0, h * .1, w / 2, 0); c.quadraticCurveTo(w, h * .1, w, h * .4); c.lineTo(w, h); c.closePath(); c.clip();
      for (let y = 0; y < 10; y++) for (let x = 0; x < 6; x++) { c.fillStyle = pal[(x * 7 + y * 3 + (x * y) % 4) % 6]; c.fillRect(x * 43, y * 40, 43, 40); }
      const s = c.createRadialGradient(128, 150, 5, 128, 150, 70); s.addColorStop(0, '#fffbe0'); s.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = s; c.fillRect(0, 60, w, 180);
      c.strokeStyle = 'rgba(15,15,25,.9)'; c.lineWidth = 4; for (let x = 0; x <= w; x += 43) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (let x = 6; x < w; x += 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }   // cellules solaires
    });
    ecran(g, plan(1.2, 1.9), verre, 0, 0, 0, { transparent: true, toneMapped: false });
    add(g, box(1.3, .06, .1), GOLD(), 0, -.97, 0); [-.63, .63].forEach(x => add(g, box(.05, 1.3, .08), GOLD(), x, -.3, 0));
    add(g, box(.06, .06, .02), N(0x5fffd0, 1.8), 0, -.97, .06);                                    // voyant de production
    return g;
  },
};
