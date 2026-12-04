/* 6. Sac en matériaux recyclés */
import * as THREE from 'three';
import { M, N, GOLD, box, sph, plan, ecran, add, tex, txt } from '../outils.js';

export default {
  cle: 'sac', place: [3.6, .78, -.6, 1.8],
  construire(){
    const g = new THREE.Group();
    const vert = M(0x2f9e6b, { roughness: .75 }), vertF = M(0x1f7a50, { roughness: .75 }), cuivre = GOLD();
    add(g, box(.28, .17, .1), vert, 0, .085, 0); add(g, box(.286, .075, .106), vertF, 0, .17, 0);                          // corps + rabat
    add(g, box(.04, .034, .012), cuivre, 0, .15, .056); add(g, sph(.006, 12, 8), N(0x5fffd0, 1.6), 0, .15, .063);          // fermoir
    add(g, new THREE.TorusGeometry(.09, .008, 10, 28, Math.PI), cuivre, 0, .205, 0);                                       // anse
    const rec = tex(128, 64, (c) => {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      txt(c, '♻', 64, 26, '36px sans-serif', '#fff'); txt(c, '100 % RECYCLÉ', 64, 52, 'bold 13px sans-serif', '#fff');
    });
    ecran(g, plan(.12, .06), rec, 0, .075, .0515, { transparent: true });
    return g;
  },
};
