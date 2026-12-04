/* 9. Veste thermorégulatrice connectée */
import * as THREE from 'three';
import { M, N, GOLD, DS, box, plan, add, tex, remplir, txt, ecran } from '../outils.js';
import { forme, veste } from './mannequin.js';

export default {
  cle: 'veste_thermo', place: [4.4, 0, -.2], vue: { cy: 1.3, h: .7, d: 1.8, a: -.3 },
  construire(){
    const g = new THREE.Group(); forme(g, .26);
    const tissu = M(0x2b3a67, { roughness: .8, side: DS }), noir = M(0x14141a, { roughness: .5, side: DS });
    veste(g, tissu, tissu, noir, N(0x5fffd0, 1.5));
    add(g, box(.012, .62, .03), GOLD(), 0, 1.25, .136);                                                              // zip
    add(g, box(.12, .12, .02), N(0xff7a3a, 1.6), -.1, 1.3, .148); add(g, box(.12, .12, .02), N(0xff7a3a, 1.6), .1, 1.15, .148);   // zones chauffantes
    const aff = tex(128, 64, (c, w, h) => {
      remplir(c, w, h, '#04121a');
      const d = c.createLinearGradient(0, 0, w, 0); d.addColorStop(0, '#5fb4ff'); d.addColorStop(1, '#ff7a3a'); c.fillStyle = d; c.fillRect(8, 50, w - 16, 6);
      c.fillStyle = '#fff'; c.fillRect(8 + (w - 16) * .62 - 2, 46, 4, 14);
      c.textBaseline = 'middle'; txt(c, '21,5°', 8, 24, 'bold 30px sans-serif', '#fff'); txt(c, 'AUTO', 84, 24, '13px sans-serif', '#5fffd0');
    });
    ecran(g, plan(.11, .055), aff, .1, 1.4, .1525);   // écran de température
    g.rotation.y = -.3;
    return g;
  },
};
