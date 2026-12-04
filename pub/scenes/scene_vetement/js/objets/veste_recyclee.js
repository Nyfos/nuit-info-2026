/* 10. Veste en textile recyclé (patchwork) */
import * as THREE from 'three';
import { M, GOLD, DS, box, cyl, plan, add, tex, remplir, txt, ecran, PI2 } from '../outils.js';
import { forme, veste } from './mannequin.js';

export default {
  cle: 'veste_recyclee', place: [-4.1, 0, -1.8], vue: { cy: 1.3, h: .7, d: 1.8, a: .45 },
  construire(){
    const g = new THREE.Group(); forme(g, .26);
    const patch = rep => tex(256, 256, (c, w, h) => {
      const cols = ['#2f9e6b', '#1f7a50', '#c9b79c', '#3d5a80', '#8a9a5b', '#e9dcd2', '#6b8e6b', '#b08968'];
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        c.fillStyle = cols[(x * 3 + y * 5 + x * y) % 8]; c.fillRect(x * 64, y * 64, 64, 64);
        c.strokeStyle = 'rgba(245,240,230,.85)'; c.lineWidth = 2; c.setLineDash([6, 4]); c.strokeRect(x * 64 + 4, y * 64 + 4, 56, 56);
      }
      c.setLineDash([]); c.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 300; i++) c.fillRect((i * 73) % w, (i * 131) % h, 2, 2);
    }, rep);
    const torse = M(0xffffff, { map: patch([2, 1]), roughness: .95, side: DS }), manche = M(0xffffff, { map: patch([1, 1]), roughness: .95, side: DS });
    const cote = M(0x1f7a50, { roughness: .9, side: DS });
    veste(g, torse, manche, cote, cote);
    add(g, cyl(.228, .228, .07, 32), cote, 0, .94, 0).scale.z = .62;                                                  // bord côtelé
    for (let i = 0; i < 4; i++) add(g, cyl(.014, .014, .01, 12), GOLD(), 0, 1.0 + i * .14, .145).rotation.x = PI2;   // boutons
    [-1, 1].forEach(sd => add(g, box(.1, .09, .02), M(0x3d5a80, { roughness: .95 }), sd * .1, 1.1, .15));             // poches plaquées
    const eti = tex(128, 64, (c, w, h) => {
      remplir(c, w, h, '#1a1a1f'); c.textAlign = 'center'; c.textBaseline = 'middle';
      txt(c, '♻', 64, 22, '30px sans-serif', '#5fffd0'); txt(c, '42 BOUTEILLES', 64, 48, 'bold 13px sans-serif', '#fff');
    });
    ecran(g, plan(.11, .055), eti, .1, 1.38, .153);   // étiquette
    g.rotation.y = .4;
    return g;
  },
};
