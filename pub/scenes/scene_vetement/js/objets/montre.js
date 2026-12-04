/* 5. Montre connectée */
import * as THREE from 'three';
import { M, GOLD, box, cyl, ecran, add, tex, remplir, txt, PI2 } from '../outils.js';

export default {
  cle: 'montre', place: [2.4, .78, -.6, 2.4],
  construire(){
    const g = new THREE.Group();
    const cuivre = GOLD(), R = .05, cy = .012 + R + .004;
    add(g, cyl(.07, .075, .012), M(0x14141a, { roughness: .4 }), 0, .006, 0);                                              // socle
    add(g, new THREE.CylinderGeometry(R, R, .028, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: .85, side: THREE.DoubleSide }), 0, cy, 0).rotation.z = PI2;   // bracelet
    add(g, box(.032, .006, .018), cuivre, 0, cy + R + .003, 0);                                                            // boucle
    const zb = R + .003;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => add(g, box(.01, .018, .014), cuivre, sx * .014, cy + sy * .037, zb));   // attaches
    add(g, cyl(.034, .036, .014, 40), M(0x2a2a30, { metalness: .9, roughness: .25 }), 0, cy, zb).rotation.x = PI2;         // boîtier
    add(g, new THREE.TorusGeometry(.034, .004, 10, 40), cuivre, 0, cy, zb + .007);                                         // lunette
    const cadran = tex(128, 128, (c, w, h) => {
      remplir(c, w, h, '#05080c'); c.lineWidth = 6;
      [[56, '#ff5a5f', .8], [48, '#5fffd0', .6], [40, '#ffffff', .45]].forEach(([r, col, pr]) => {
        c.strokeStyle = col + '44'; c.beginPath(); c.arc(64, 64, r, 0, 7); c.stroke();
        c.strokeStyle = col; c.beginPath(); c.arc(64, 64, r, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); c.stroke();
      });
      c.textAlign = 'center'; c.textBaseline = 'middle';
      txt(c, '10:09', 64, 58, 'bold 26px sans-serif', '#fff'); txt(c, '♥ 72', 64, 82, '14px sans-serif', '#ff5a5f');
    });
    ecran(g, new THREE.CircleGeometry(.03, 40), cadran, 0, cy, zb + .0075);                                                // écran
    add(g, cyl(.005, .005, .012, 16), cuivre, .04, cy + .012, zb).rotation.z = PI2;                                        // couronne
    add(g, box(.005, .012, .008), cuivre, .038, cy - .01, zb);                                                             // bouton
    g.rotation.y = -.35;
    return g;
  },
};
