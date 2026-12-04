/* 10. Grotte de Lascaux interactive (arche de roche + peintures + points d'interaction) */
import * as THREE from 'three';
import { M, N, plan, add, tex, remplir, ecran } from '../outils.js';

export default {
  cle: 'lascaux', place: [1.1, .2, -1.8], vue: { cy: 1.0, h: 1.6, d: 3.0, a: -.2 },
  construire(anims){
    const g = new THREE.Group(), roche = M(0x6b5a4a, { roughness: 1, flatShading: true });
    const fresque = tex(256, 200, (c, w, h) => {
      remplir(c, w, h, '#b99772'); c.strokeStyle = '#3a1e12'; c.fillStyle = '#5a2d1a'; c.lineWidth = 3;
      [[70, 120, 1], [170, 135, -1]].forEach(([x, y, s]) => {
        c.beginPath(); c.ellipse(x, y, 38, 20, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + s * 42, y - 8, 14, 11, 0, 0, 7); c.fill();
        [[-22], [-8], [10], [24]].forEach(([dx]) => { c.beginPath(); c.moveTo(x + dx, y + 14); c.lineTo(x + dx, y + 44); c.stroke(); });
        c.beginPath(); c.arc(x + s * 46, y - 20, 9, 0, 3.14); c.stroke();                                // cornes
      });
      c.fillStyle = '#a3321f'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(215 + k * 3, 40 + k * 2, 8, 0, 7); c.fill(); }   // main négative
    });
    add(g, plan(1.1, .9), M(0xffffff, { map: fresque, roughness: 1 }), 0, .6, -.15);
    [[-.65, .3], [-.68, .75], [-.58, 1.2], [.65, .3], [.68, .75], [.58, 1.2], [-.3, 1.4], [.3, 1.42]].forEach(([x, y], i) => add(g, new THREE.IcosahedronGeometry(.3 + (i % 3) * .04, 1), roche, x, y, 0).rotation.set(i, i * 2, 0));
    [[-.3, .7], [.2, .8], [.4, .45]].forEach(([x, y], i) => { const p = add(g, new THREE.SphereGeometry(.03, 12, 10), N(0x5fffd0, 2), x, y, -.12); anims.push(t => p.scale.setScalar(1 + .3 * Math.sin(t * 3 + i))); });   // points interactifs
    return g;
  },
};
