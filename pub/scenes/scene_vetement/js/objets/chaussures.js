/* 2. Piédestal : chaussures connectées */
import * as THREE from 'three';
import { M, N, box, cyl, sph, plan, add, tex, remplir, txt, ecran, anneau, PI2 } from '../outils.js';

/* Pièce arrondie en plan (semelles) */
function slab(p, len, h, w, mat, x = 0, y = 0, z = 0){
  const r = w / 2, g = new THREE.Group(); g.position.set(x, y, z);
  add(g, box(len - w, h, w), mat); [-1, 1].forEach(s => add(g, cyl(r, r, h, 24), mat, s * (len - w) / 2, 0, 0)); p.add(g); return g;
}

export default {
  cle: 'chaussures', place: [-.6, 0, .3, 1.0],
  construire(){
    const g = new THREE.Group();
    add(g, cyl(.3, .32, .9), M(0x14141a, { roughness: .15, metalness: .3 }), 0, .45, 0);
    anneau(g, .3, .9, 0x5fffd0);
    const s = new THREE.Group(); s.position.y = .91; s.rotation.y = -.5; s.scale.setScalar(1.75); g.add(s);
    const blanc = M(0xf4f1ec, { roughness: .35 }), noir = M(0x15151a, { roughness: .6 }), corail = M(0xff5a5f, { roughness: .4 });
    slab(s, .31, .012, .108, noir);                           // semelle d'usure
    slab(s, .30, .008, .114, N(0x5fffd0, 2.2), 0, .01);       // bande LED
    slab(s, .29, .03, .11, blanc, 0, .029);                   // semelle intermédiaire
    const ell = (mat, x, y, z, a, b, c) => add(s, sph(1, 28, 18), mat, x, y, z).scale.set(a, b, c);
    ell(blanc, .075, .07, 0, .085, .042, .05);                // bout
    ell(blanc, .01, .085, 0, .1, .05, .052);                  // dessus
    ell(blanc, -.085, .1, 0, .06, .065, .052);                // talon
    ell(noir, .115, .06, 0, .04, .03, .046);                  // renfort du bout
    [1, -1].forEach(sd => { const w = add(s, sph(1, 20, 12), corail, 0, .085, sd * .052); w.scale.set(.085, .022, .004); w.rotation.z = .3; });
    add(s, new THREE.TorusGeometry(.033, .007, 10, 24), noir, -.085, .163, 0).rotation.x = PI2;   // collerette
    add(s, box(.055, .075, .026), noir, -.02, .12, 0).rotation.z = -.55;                          // languette
    for (let i = 0; i < 5; i++) add(s, cyl(.004, .004, .075, 8), M(0xeafff8, { roughness: .8 }), -.012 + i * .021, .128 - i * .0165, 0).rotation.x = PI2;   // lacets
    add(s, box(.012, .035, .03), N(0x5fffd0, 1.6), -.147, .105, 0);                               // pastille talon
    const aff = tex(128, 48, (c, w, h) => {
      remplir(c, w, h, '#031a14'); c.textBaseline = 'middle';
      txt(c, '12 480', 8, 20, 'bold 30px sans-serif', '#5fffd0'); txt(c, 'pas · 8,4 km', 8, 40, '14px sans-serif', '#5fffd0');
    });
    ecran(s, plan(.06, .0225), aff, .02, .034, .0565);        // écran de la semelle
    return g;
  },
};
