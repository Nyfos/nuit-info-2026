/* 3. Machine volante de Léonard de Vinci (drone de secours, suspendu) */
import * as THREE from 'three';
import { M, N, DS, box, cyl, add, groupe } from '../outils.js';

export default {
  cle: 'machine_volante', place: [.2, 2.45, -.4], vue: { cy: 2.4, h: 1.2, d: 3.2, a: 0 },
  construire(anims){
    const g = new THREE.Group(), bois = M(0x9a6a3a, { roughness: .6 }), toile = M(0xf2e6c8, { roughness: .8, side: DS });
    add(g, new THREE.SphereGeometry(1, 24, 16), bois, 0, 0, 0).scale.set(.5, .1, .14);
    add(g, box(.18, .01, .1), M(0xffffff), 0, -.1, 0); add(g, box(.02, .08, .01), N(0xff5a6e, 1.8), 0, -.1, .055); add(g, box(.08, .02, .01), N(0xff5a6e, 1.8), 0, -.1, .055);   // croix de secours
    [-.2, .2].forEach(x => add(g, cyl(.006, .006, 1.15), M(0x99aabb, { metalness: .9 }), x, .58, 0));   // câbles de suspension
    [-1, 1].forEach(s => {
      const aile = groupe(g, s * .1, .02, 0);
      add(aile, box(1.3, .008, .45), toile, s * .65, 0, 0);
      for (let k = 0; k < 5; k++) add(aile, box(.012, .014, .46), bois, s * (.2 + k * .25), 0, 0);   // nervures
      anims.push(t => { aile.rotation.z = s * Math.sin(t * 2) * .12; });
      [-1, 1].forEach(z => {
        const r = groupe(g, s * .55, .14, z * .3); add(r, cyl(.01, .01, .14), bois, 0, -.07, 0);
        const pales = groupe(r, 0, 0, 0); add(pales, box(.3, .006, .03), N(0x5fffd0, 1.2), 0, 0, 0); add(pales, box(.03, .006, .3), N(0x5fffd0, 1.2), 0, 0, 0);
        anims.push(t => { pales.rotation.y = t * 18; });
      });
    });
    return g;
  },
};
