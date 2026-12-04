/* 4. Lunettes à réalité augmentée */
import * as THREE from 'three';
import { M, N, GOLD, box, cyl, sph, plan, add, tex, remplir, PI2 } from '../outils.js';

/* Rectangle à coins arrondis (pour les montures) */
function rrShape(w, h, r, cx = 0, cy = 0){
  const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}

export default {
  cle: 'lunettes', place: [3, .78, -.45, 2],
  construire(){
    const g = new THREE.Group();
    const blanc = M(0xf4f1ec, { roughness: .5 }), noir = M(0x15151a, { roughness: .35, metalness: .3 }), cuivre = GOLD();
    add(g, cyl(.055, .065, .03), noir, 0, .015, 0); add(g, cyl(.022, .03, .09), blanc, 0, .075, 0);                       // buste support
    add(g, sph(1), blanc, 0, .175, 0).scale.set(.062, .08, .075);
    const fo = rrShape(.2, .058, .02); [-1, 1].forEach(sd => fo.holes.push(rrShape(.074, .042, .014, sd * .049, 0)));
    add(g, new THREE.ExtrudeGeometry(fo, { depth: .012, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }), noir, 0, .19, .085);   // monture
    const hud = tex(128, 64, (c, w, h) => {
      remplir(c, w, h, '#000'); c.strokeStyle = '#5fffd0'; c.fillStyle = '#5fffd0'; c.lineWidth = 2;
      c.beginPath(); c.arc(64, 32, 18, 0, 7); c.stroke(); c.beginPath(); c.moveTo(64, 8); c.lineTo(64, 20); c.moveTo(64, 44); c.lineTo(64, 56); c.moveTo(40, 32); c.lineTo(52, 32); c.moveTo(76, 32); c.lineTo(88, 32); c.stroke();
      c.font = 'bold 12px sans-serif'; c.fillText('120 m', 8, 14); c.fillText('72 ♥', 90, 58); c.beginPath(); c.moveTo(8, 50); c.lineTo(20, 44); c.lineTo(20, 56); c.fill();
    });
    [-1, 1].forEach(sd => {
      add(g, plan(.07, .038), new THREE.MeshStandardMaterial({ color: 0x9ffff0, transparent: true, opacity: .3, roughness: .05, metalness: .2, emissive: 0x5fffd0, emissiveMap: hud, emissiveIntensity: 1.4, side: THREE.DoubleSide }), sd * .049, .19, .091);   // verres avec affichage
      add(g, box(.008, .014, .17), noir, sd * .106, .195, .005);                                                           // branche
      add(g, box(.008, .02, .045), noir, sd * .098, .18, -.088).rotation.y = -sd * .35;                                    // embout
      add(g, cyl(.006, .006, .02, 12), cuivre, sd * .103, .195, .09);                                                      // charnière
      add(g, box(.024, .014, .028), noir, sd * .098, .212, .068);                                                          // module projecteur
      add(g, cyl(.005, .005, .004, 12), N(0x5fffd0, 2), sd * .098, .212, .084).rotation.x = PI2;                           // optique
      add(g, sph(.006, 10, 8), blanc, sd * .016, .18, .081);                                                               // plaquette de nez
    });
    add(g, sph(.004, 10, 8), N(0xff5a5f, 2), 0, .214, .099);                                                               // caméra
    g.rotation.y = -.35;
    return g;
  },
};
