/* 6. Télescope de Galilée nouvelle génération */
import * as THREE from 'three';
import { M, N, GOLD, cyl, sph, add, groupe, anneau, PI2 } from '../outils.js';

export default {
  cle: 'telescope', place: [4.2, 0, -1.5], vue: { cy: 1.3, h: 1.8, d: 3.0, a: -.4 },
  construire(anims){
    const g = new THREE.Group(), blanc = M(0xeef3f5, { roughness: .35, metalness: .3 }), acier = GOLD();
    [0, 2.09, 4.19].forEach(a => { const dx = Math.sin(a), dz = Math.cos(a); add(g, cyl(.016, .016, 1.1, 10), acier, dx * .17, .55, dz * .17).rotation.set(-dz * .3, 0, dx * .3); });
    add(g, sph(.07, 16, 12), acier, 0, 1.1, 0);
    const tube = groupe(g, 0, 1.15, 0); tube.rotation.z = .9;
    add(tube, cyl(.055, .065, 1.1, 32), blanc, 0, .3, 0);
    [-.15, .2, .6].forEach(y => add(tube, cyl(.07, .07, .03, 32), acier, 0, y, 0));
    add(tube, cyl(.05, .05, .01, 32), N(0x5fffd0, 2), 0, .86, 0);                                  // lentille
    add(tube, cyl(.015, .015, .16, 12), acier, 0, -.3, .09).rotation.x = PI2;                      // oculaire
    anims.push(t => { tube.rotation.x = .05 * Math.sin(t * .5); });
    return g;
  },
};
