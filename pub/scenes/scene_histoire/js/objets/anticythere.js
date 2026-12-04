/* 4. Calculateur d'Anticythère 2.0 (engrenages en bronze qui tournent) */
import * as THREE from 'three';
import { M, N, cyl, add, groupe, PI2 } from '../outils.js';

export default {
  cle: 'anticythere', place: [2.5, .78, -.6, 2.2],
  construire(anims){
    const g = new THREE.Group(), bronze = M(0xb08a4a, { metalness: .9, roughness: .35 });
    add(g, cyl(.07, .08, .012), M(0x14232a, { roughness: .4 }), 0, .006, 0);
    add(g, cyl(.065, .065, .014, 40), M(0x3a2f20, { metalness: .6, roughness: .5 }), 0, .1, 0).rotation.x = PI2;   // plaque
    [[-.03, .12, .035, 14, .9], [.03, .08, .028, 10, -1.4], [.005, .145, .02, 8, 2.2]].forEach(([x, y, r, dents, v]) => {
      const gp = groupe(g, x, y, .012); add(gp, cyl(r, r, .008, dents), bronze, 0, 0, 0).rotation.x = PI2; add(gp, cyl(.006, .006, .012, 8), N(0x5fffd0, 1.6), 0, 0, 0).rotation.x = PI2;
      anims.push(t => { gp.rotation.z = t * v; });
    });
    g.rotation.y = -.3;
    return g;
  },
};
