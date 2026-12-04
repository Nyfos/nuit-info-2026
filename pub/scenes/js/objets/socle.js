/* Socle commun aux maquettes : bloc de béton + plaque d'information (titre, ligne 2). */
import * as THREE from 'three';
import { M, box, plan, add, tex, remplir, txtFit, ecran } from '../outils.js';

export function socle(g, l, h, p, titre, ligne){
  add(g, box(l, h, p), M(0x3b3f45, { roughness: .8 }), 0, h / 2, 0);
  add(g, box(l + .06, .03, p + .06), M(0xff8a1f, { roughness: .5 }), 0, h + .015, 0);
  const plaque = tex(256, 64, (c, w, hh) => {
    remplir(c, w, hh, '#14181c'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, hh - 4);
    c.textAlign = 'center'; c.textBaseline = 'middle'; txtFit(c, titre, 128, 24, 22, 'bold Arial', '#fff', w - 24); txtFit(c, ligne, 128, 47, 16, 'Arial', '#5fd38d', w - 24);
  });
  ecran(g, plan(Math.min(l * .8, .9), Math.min(l * .8, .9) / 4), plaque, 0, h * .5, p / 2 + .004);
  return h + .03;   // hauteur du dessus
}
