/* 1. Armure romaine intelligente */
import * as THREE from 'three';
import { M, N, box, cyl, sph, add, anneau, PI2 } from '../outils.js';

export default {
  cle: 'armure', place: [-2, 0, -1.2], vue: { cy: .95, h: 1.9, d: 3.0, a: .2 },
  construire(anims){
    const g = new THREE.Group(), acier = M(0xc9d3d8, { metalness: .9, roughness: .28, envMapIntensity: .9 }), cuir = M(0x7a2f2a, { roughness: .75 }), peau = M(0xd8c9a8);
    add(g, cyl(.3, .32, .04), M(0x20303a, { metalness: .6, roughness: .3 }), 0, .02, 0);
    add(g, cyl(.02, .02, .9), M(0x99aabb, { metalness: .9, roughness: .3 }), 0, .45, 0);
    add(g, cyl(.05, .06, .1), peau, 0, 1.62, 0); add(g, sph(.1), peau, 0, 1.74, 0);
    for (let i = 0; i < 7; i++) { const r = .2 + .025 * Math.sin(i * .55); add(g, cyl(r, r + .012, .085), acier, 0, .98 + i * .08, 0).scale.z = .65; }   // bandes du plastron
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(g, box(.06, .2, .012), cuir, Math.sin(a) * .22, .86, Math.cos(a) * .15).rotation.y = a; }   // lanières
    [-1, 1].forEach(s => {
      add(g, sph(.1, 20, 14), acier, s * .26, 1.5, 0).scale.set(1, .7, 1);
      add(g, cyl(.05, .045, .5, 16), acier, s * .33, 1.2, 0).rotation.z = s * .2;
      add(g, cyl(.052, .052, .03, 16), N(0x5fffd0, 1.6), s * .41, .96, 0).rotation.z = s * .2;     // capteur de poignet
    });
    add(g, new THREE.SphereGeometry(.115, 24, 16, 0, PI2 * 4, 0, PI2), acier, 0, 1.76, 0);          // casque
    add(g, box(.03, .08, .2), M(0xb3232f, { roughness: .8 }), 0, 1.9, 0);                            // crinière
    add(g, box(.04, .14, .012), N(0xff5a6e, 1.8), 0, 1.3, .148); add(g, box(.14, .04, .012), N(0xff5a6e, 1.8), 0, 1.3, .148);   // croix de soin
    [[-.12, 1.12], [.12, 1.12], [-.1, 1.46], [.1, 1.46]].forEach(([x, y]) => add(g, sph(.012, 10, 8), N(0x5fffd0, 2), x, y, .142));   // capteurs de chocs
    const ring = anneau(g, .23, 1.45, 0x5fffd0); anims.push(t => ring.scale.setScalar(1 + .05 * Math.sin(t * 3)));
    return g;
  },
};
