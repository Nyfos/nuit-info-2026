/* 2. Bibliothèque d'Alexandrie numérique */
import * as THREE from 'three';
import { M, N, box, cyl, add, PI2 } from '../outils.js';

export default {
  cle: 'bibliotheque', place: [-3.6, 0, -2.75], vue: { cy: 1.2, h: 2.3, d: 3.6, a: .25 },
  construire(anims){
    const g = new THREE.Group(), bois = M(0x6b4a33, { roughness: .6 }), cols = [0x8a3b2e, 0xc9a24a, 0x2d5f6b, 0xe8dcc0, 0x4a3a6b];
    [-.7, .7].forEach(x => add(g, box(.05, 2.3, .38), bois, x, 1.15, 0)); add(g, box(1.45, .05, .38), bois, 0, 2.3, 0);
    for (let i = 0; i < 5; i++) {
      add(g, box(1.4, .04, .38), bois, 0, .02 + i * .5, 0);
      if (i === 2) continue;                                                                    // l'étagère centrale porte l'hologramme
      for (let j = 0; j < 9; j++) add(g, box(.08, .26 + (j % 3) * .06, .26), M(cols[(i + j) % 5], { roughness: .85 }), -.58 + j * .145, .17 + i * .5, 0);
    }
    for (let k = 0; k < 3; k++) add(g, cyl(.03, .03, .34, 14), M(0xe8dcc0, { roughness: .8 }), -.4 + k * .08, 1.2 + .04 * k, .05).rotation.z = PI2;   // rouleaux de papyrus
    const globe = add(g, new THREE.IcosahedronGeometry(.2, 2), new THREE.MeshBasicMaterial({ color: 0x5fffd0, wireframe: true, transparent: true, opacity: .8 }), .3, 1.25, 0);
    add(g, new THREE.SphereGeometry(.07, 16, 12), N(0x5fffd0, 2), .3, 1.25, 0);
    anims.push(t => { globe.rotation.y = t * .6; globe.rotation.x = .3; });
    return g;
  },
};
