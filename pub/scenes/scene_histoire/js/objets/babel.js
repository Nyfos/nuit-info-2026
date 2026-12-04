/* 7. Tour de Babel universelle (les langues tournent autour) */
import * as THREE from 'three';
import { M, N, cyl, sph, add, groupe } from '../outils.js';

export default {
  cle: 'babel', place: [3.5, .78, -.55, 1.6],
  construire(anims){
    const g = new THREE.Group(), pierre = M(0xe3d3b5, { roughness: .8 });
    add(g, cyl(.15, .16, .02), M(0x14232a, { roughness: .4 }), 0, .01, 0);
    for (let i = 0; i < 6; i++) {
      const t = add(g, cyl(.12 - .017 * i, .13 - .017 * i, .05), pierre, 0, .045 + i * .052, 0); t.rotation.y = i * .5;
      add(g, new THREE.TorusGeometry(.125 - .017 * i, .006, 8, 32), N([0xff5a6e, 0xffd95f, 0x5fffd0, 0x5fb4ff, 0x9b59d0, 0x35ff8a][i], 1.6), 0, .072 + i * .052, 0).rotation.x = Math.PI / 2;
    }
    const helice = groupe(g, 0, .17, 0);
    for (let k = 0; k < 14; k++) { const a = k * .8; add(helice, sph(.012, 10, 8), N([0xff5a6e, 0x5fffd0, 0xffd95f, 0x5fb4ff][k % 4], 2), Math.cos(a) * .2, k * .014 - .1, Math.sin(a) * .2); }
    anims.push(t => { helice.rotation.y = t * .8; });
    return g;
  },
};
