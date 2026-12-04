/* 8. Jardins suspendus de Babylone (terrasses végétales) */
import * as THREE from 'three';
import { M, N, box, cyl, sph, add, anneau } from '../outils.js';

export default {
  cle: 'jardins', place: [-4.05, 0, .25], vue: { cy: .85, h: 1.7, d: 3.0, a: .3 },
  construire(anims){
    const g = new THREE.Group(), pierre = M(0xcfc3a8, { roughness: .8 }), vert = M(0x2f9e5b, { roughness: .8 }), vigne = M(0x3fb36a, { roughness: .8 });
    [[1.0, .7], [.85, .6], [.7, .5], [.55, .4]].forEach(([w, d], i) => {
      const y = .15 + i * .3;
      add(g, box(w, .3, d), pierre, 0, y, 0); add(g, box(w - .06, .04, d - .06), M(0x4a3a2a, { roughness: 1 }), 0, y + .16, 0);
      for (let k = 0; k < 4; k++) add(g, sph(.11, 12, 10), vert, -w / 2 + .15 + k * (w - .3) / 3, y + .22, d / 2 - .12).scale.y = .8;   // buissons
      for (let k = 0; k < 5; k++) add(g, cyl(.008, .008, .2 + (k % 3) * .06, 6), vigne, -w / 2 + .1 + k * (w - .2) / 4, y + .02, d / 2 + .005);   // lianes pendantes
    });
    add(g, cyl(.025, .03, .6, 10), M(0x7a5a3a), 0, 1.5, 0);                                        // palmier
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; add(g, new THREE.ConeGeometry(.04, .4, 6), vert, Math.cos(a) * .14, 1.78, Math.sin(a) * .14).rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); }
    const ring = anneau(g, .5, .02, 0x35ff8a, 1.6); anims.push(t => { ring.scale.setScalar(1 + .04 * Math.sin(t * 2)); });
    return g;
  },
};
