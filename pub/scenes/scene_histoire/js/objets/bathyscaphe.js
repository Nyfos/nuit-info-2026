/* 9. Bathyscaphe nouvelle génération (sur piédestal, flotte doucement) */
import * as THREE from 'three';
import { M, N, cyl, sph, box, add, groupe, anneau, PI2 } from '../outils.js';

export default {
  cle: 'bathyscaphe', place: [-.6, 0, .3, 1.0],
  construire(anims){
    const g = new THREE.Group();
    add(g, cyl(.3, .32, .9), M(0x14232a, { roughness: .15, metalness: .3 }), 0, .45, 0); anneau(g, .3, .9, 0x5fffd0);
    const s = groupe(g, 0, 1.25, 0); s.rotation.y = -.4;
    const orange = M(0xff8a3d, { roughness: .35, metalness: .3 });
    add(s, sph(1, 28, 18), orange, 0, .1, 0).scale.set(.42, .12, .13);                              // flotteur
    add(s, sph(.15, 24, 18), M(0xc9d3d8, { metalness: .9, roughness: .2 }), .05, -.08, 0);          // cabine sphérique
    add(s, cyl(.06, .06, .02, 24), N(0x5fffd0, 1.8), .17, -.06, 0).rotation.z = PI2;                // hublot
    add(s, sph(.025, 10, 8), N(0xffd95f, 2.5), .4, .08, 0);                                         // phare
    add(s, box(.02, .14, .09), orange, -.4, .1, 0);                                                 // dérive
    const helice = groupe(s, -.46, .1, 0); add(helice, box(.01, .16, .02), M(0x99aabb, { metalness: .9 }), 0, 0, 0); add(helice, box(.01, .02, .16), M(0x99aabb, { metalness: .9 }), 0, 0, 0);
    anims.push(t => { helice.rotation.x = t * 10; s.position.y = 1.25 + .015 * Math.sin(t * 1.5); });
    return g;
  },
};
