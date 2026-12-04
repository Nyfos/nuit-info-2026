/* Décor d'arrière-plan (non cliquable) : salle d'un musée d'histoire. Renvoie les meubles utilisés par la caméra. */
import * as THREE from 'three';
import { M, N, GOLD, box, cyl, lathe, plan, add, groupe, ecran, tex, disque, ponctuelle, PI2 } from './outils.js';

export function construireDecor(scene){
  const or = GOLD(), pierre = M(0xd9cbb0, { roughness: .85 });
  // Tapis bordeaux
  add(scene, new THREE.CircleGeometry(1.9, 64), M(0x6e2430, { roughness: 1 }), -1.1, .005, -.1).rotation.x = -PI2;
  add(scene, new THREE.RingGeometry(1.45, 1.55, 64), or, -1.1, .008, -.1).rotation.x = -PI2;
  // Colonnes antiques
  [-2.55, 1.45].forEach(x => { add(scene, cyl(.16, .18, 3.3, 24), pierre, x, 1.65, -2.75); add(scene, box(.5, .12, .5), pierre, x, 3.3, -2.75); add(scene, box(.45, .1, .45), pierre, x, .05, -2.75); });
  // Torche murale
  const torche = groupe(scene, -1.3, 2.1, -2.9);
  add(torche, cyl(.02, .03, .5), or, 0, 0, 0); add(torche, cyl(.07, .04, .1), or, 0, .3, 0);
  add(torche, new THREE.ConeGeometry(.07, .3, 12), N(0xff8a2a, 2.2), 0, .5, 0);
  // Carte ancienne
  add(scene, box(1.2, .66, .05), M(0x5a3d2b), 2.9, 2.35, -2.96);
  const carte = tex(256, 128, (g, w, h) => {
    g.fillStyle = '#e3cf9f'; g.fillRect(0, 0, w, h); g.fillStyle = '#b79a62';
    [[60, 50, 30, 20], [120, 70, 28, 26], [175, 45, 36, 22], [200, 85, 22, 16], [85, 95, 16, 14]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, .3, 0, 7); g.fill(); });
    g.strokeStyle = '#a3321f'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(60, 50); g.quadraticCurveTo(110, 20, 175, 45); g.stroke();
    g.setLineDash([]); g.strokeStyle = '#5a3d2b'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6); disque(g, 225, 25, 12, 'rgba(90,61,43,.4)');
  });
  ecran(scene, plan(1.1, .56), carte, 2.9, 2.35, -2.93);
  // Tapisserie
  add(scene, box(.58, .73, .05), or, 1.9, 2.4, -2.96);
  const tap = tex(64, 80, (g) => {
    g.fillStyle = '#6e2430'; g.fillRect(0, 0, 64, 80); disque(g, 32, 34, 18, '#e0b861'); disque(g, 32, 34, 12, '#6e2430');
    g.fillStyle = '#e0b861'; g.fillRect(8, 8, 48, 4); g.fillRect(8, 68, 48, 4);
  });
  ecran(scene, plan(.48, .63), tap, 1.9, 2.4, -2.93);
  // Vitrine d'amphores
  const vit = groupe(scene, 4.5, 0, -2.7), terre = M(0xb5562f, { roughness: .8 });
  add(vit, box(.9, 1.9, .4), M(0x4a3426, { roughness: .6 }), 0, .95, 0);
  add(vit, box(.78, 1.78, .02), M(0xe8f2ff, { metalness: .8, roughness: .1, transparent: true, opacity: .3 }), 0, .95, .21);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) add(vit, lathe([[.001, 0], [.05, .03], [.06, .11], [.03, .2], [.025, .25], [.04, .27]]), terre, -.25 + j * .25, .12 + i * .55, 0);
  // Olivier en pot
  const plante = groupe(scene, -4.5, 0, -1.3);
  add(plante, cyl(.22, .16, .4), M(0xb5562f, { roughness: .8 }), 0, .2, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(plante, new THREE.ConeGeometry(.05, .6, 6), M(0x6f8f4e, { roughness: .7 }), Math.cos(a) * .1, .7, Math.sin(a) * .1).rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }
  // Brasero sur trépied
  const lampe = groupe(scene, 2.2, 0, -2.4);
  [0, 2.09, 4.19].forEach(a => add(lampe, cyl(.015, .015, 1.3), or, Math.sin(a) * .1, .65, Math.cos(a) * .1).rotation.set(-Math.cos(a) * .15, 0, Math.sin(a) * .15));
  add(lampe, cyl(.22, .12, .14, 24), or, 0, 1.3, 0); add(lampe, new THREE.ConeGeometry(.15, .4, 12), N(0xff8a2a, 2.2), 0, 1.55, 0);
  ponctuelle(scene, 0xff9a4a, 6, 5, 2.2, 1.7, -2.3);
  // Banc de pierre
  const banc = groupe(scene, 1.7, 0, 1.2); banc.rotation.y = -.25;
  add(banc, box(1.4, .22, .55), pierre, 0, .4, 0); [-.55, .55].forEach(x => add(banc, box(.2, .3, .5), pierre, x, .15, 0));
  // Socle de la grotte
  const rack = groupe(scene, 1.1, 0, -1.8); add(rack, box(1.7, .2, 1.1), M(0x6b5a4a, { roughness: .7 }), 0, .1, 0);
  // Table d'exposition
  const table = groupe(scene, 3, 0, -.6), orT = GOLD();
  add(table, box(1.8, .06, .9), M(0x5a3d2b, { roughness: .4 }), 0, .75, 0);
  [[-.8, -.38], [.8, -.38], [-.8, .38], [.8, .38]].forEach(([x, z]) => add(table, cyl(.03, .025, .75), orT, x, .375, z));
  return { table, rack, banc, plante, lampe, vit };
}
