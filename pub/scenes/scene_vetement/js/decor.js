/* Décor d'arrière-plan (non cliquable). Renvoie les meubles utilisés par la caméra et l'assombrissement. */
import * as THREE from 'three';
import { M, N, GOLD, box, cyl, plan, add, groupe, ecran, tex, disque, ponctuelle, PI2 } from './outils.js';

export function construireDecor(scene){
  const or = GOLD();   // doré partagé par les éléments du décor (le portant et la table ont leur propre doré)

  // Tapis
  add(scene, new THREE.CircleGeometry(1.9, 64), M(0x2a2a34, { roughness: 1 }), -1.1, .005, -.1).rotation.x = -PI2;
  add(scene, new THREE.RingGeometry(1.45, 1.55, 64), or, -1.1, .008, -.1).rotation.x = -PI2;

  // Fenêtre sur la ville
  const ciel = tex(512, 512, (g, w, h) => {
    g.scale(w / 256, h / 256);
    const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#3d93e0'); d.addColorStop(.65, '#9fd4fa'); d.addColorStop(1, '#e6f4ff'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    const so = g.createRadialGradient(190, 55, 4, 190, 55, 60); so.addColorStop(0, 'rgba(255,250,210,1)'); so.addColorStop(.3, 'rgba(255,244,190,.85)'); so.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = so; g.fillRect(0, 0, 256, 256);
    disque(g, 190, 55, 16, '#fffbe0');                                                                              // soleil
    g.fillStyle = 'rgba(255,255,255,.92)';
    [[50, 62, 24], [76, 56, 18], [100, 66, 20], [140, 118, 16], [166, 112, 22], [196, 122, 14]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.6, r * .55, 0, 0, 7); g.fill(); });   // nuages
    g.fillStyle = '#a9c0d8'; [[0, 150, 30], [28, 125, 26], [54, 160, 34], [88, 135, 28], [116, 155, 30], [146, 120, 26], [172, 150, 32], [204, 130, 28], [232, 158, 30]].forEach(([x, y, bw]) => g.fillRect(x, y, bw, 256 - y));   // immeubles lointains
    const proches = [[10, 170], [50, 140], [90, 180], [130, 150], [170, 185], [210, 160]];
    g.fillStyle = '#5f7791'; proches.forEach(([x, y]) => g.fillRect(x, y, 34, 256 - y));                          // immeubles proches
    g.fillStyle = 'rgba(225,242,255,.85)'; proches.forEach(([x, y]) => { for (let wy = y + 8; wy < 250; wy += 12) for (let wx = x + 5; wx < x + 30; wx += 10) g.fillRect(wx, wy, 5, 6); });   // fenêtres
    g.fillStyle = '#3f9e6b'; proches.forEach(([x, y]) => g.fillRect(x + 4, y - 4, 26, 4));                       // toits végétalisés
  });
  ecran(scene, plan(1.8, 1.6), ciel, .6, 1.9, -2.98);
  [[1.9, .08, 0, .84], [1.9, .08, 0, -.84], [.08, 1.6, .91, 0], [.08, 1.6, -.91, 0], [.04, 1.6, 0, 0], [1.8, .04, 0, 0]].forEach(([w, hh, x, y]) => add(scene, box(w, hh, .08), or, .6 + x, 1.9 + y, -2.95));

  // Néon "2046"
  add(scene, new THREE.TorusGeometry(.45, .018, 16, 64), N(0xff5a5f), -1.3, 2.4, -2.92);
  add(scene, new THREE.TorusGeometry(.33, .014, 16, 64), N(0x5fffd0), -1.3, 2.4, -2.92);
  const n2046 = tex(256, 128, (g) => { g.font = 'bold 90px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#5fffd0'; g.shadowBlur = 18; g.fillStyle = '#d8fff4'; g.fillText('2046', 128, 68); });
  ecran(scene, plan(.5, .25), n2046, -1.3, 2.4, -2.9, { transparent: true, toneMapped: false });

  // Tableaux
  [[2.7, 0xff9a7a], [3.4, 0x5fffd0]].forEach(([x, c]) => {
    add(scene, box(.58, .73, .05), or, x, 2.4, -2.96);
    const art = tex(64, 64, (g) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, 64, 64); disque(g, 32, 36, 20, '#' + c.toString(16).padStart(6, '0')); g.fillStyle = '#ffb38a'; g.fillRect(8, 8, 48, 6); });
    ecran(scene, plan(.48, .63), art, x, 2.4, -2.93);
  });

  // Étagère de vêtements pliés
  const etag = groupe(scene, -4.55, 0, -2.75), bois = M(0x5a3d2b);
  [-.45, .45].forEach(x => add(etag, box(.04, 2.2, .4), bois, x, 1.1, 0));
  const pile = [0xff9a7a, 0x5fffd0, 0xffb38a, 0xf5f0e6, 0x8a5cff, 0x2f9e6b];
  for (let i = 0; i < 5; i++) {
    add(etag, box(.94, .04, .4), bois, 0, .02 + i * .52, 0);
    for (let j = 0; j < 3; j++) add(etag, box(.24, .12 + (j % 2) * .06, .3), M(pile[(i + j * 2) % 6], { roughness: .95 }), -.28 + j * .28, .1 + i * .52 + .06, 0);
  }

  // Plante
  const plante = groupe(scene, 4.5, 0, -1.4);
  add(plante, cyl(.22, .16, .4), M(0xb5562f, { roughness: .8 }), 0, .2, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(plante, new THREE.ConeGeometry(.05, .6, 6), M(0x2f8f4e, { roughness: .7 }), Math.cos(a) * .1, .7, Math.sin(a) * .1).rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }

  // Lampadaire
  const lampe = groupe(scene, 2.2, 0, -2.4);
  add(lampe, cyl(.15, .17, .04), or, 0, .02, 0); add(lampe, cyl(.015, .015, 1.5), or, 0, .77, 0);
  add(lampe, new THREE.CylinderGeometry(.14, .24, .3, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe3b0, emissive: 0xffc57a, emissiveIntensity: 1.6, side: THREE.DoubleSide }), 0, 1.65, 0);
  ponctuelle(scene, 0xffd9a0, 6, 5, 2.2, 1.6, -2.3);

  // Banc en velours
  const banc = groupe(scene, 1.7, 0, 1.2), velours = M(0x1f6f5c, { roughness: .95 }); banc.rotation.y = -.25;
  add(banc, box(1.4, .22, .55), velours, 0, .4, 0); add(banc, box(1.4, .4, .12), velours, 0, .7, -.22);
  [[-.6, -.2], [.6, -.2], [-.6, .2], [.6, .2]].forEach(([x, z]) => add(banc, cyl(.025, .02, .3), or, x, .15, z));

  // Portant d'arrière-plan
  const portant = groupe(scene, 4, 0, -2.2);
  [-.55, .55].forEach(x => add(portant, cyl(.014, .014, 1.7), or, x, .85, 0)); add(portant, cyl(.014, .014, 1.1), or, 0, 1.7, 0).rotation.z = PI2;
  [0xff9a7a, 0x2a3a9a, 0xf5f0e6, 0x8a5cff, 0x2f9e6b, 0xffb38a].forEach((c, i) => add(portant, box(.12, .85, .3), M(c, { roughness: .95 }), -.4 + i * .16, 1.25, 0));

  // Portant du premier plan (supporte le T-shirt cliquable) : doré à lui
  const rack = groupe(scene, 1, 0, -1.7), orR = GOLD();
  [-.7, .7].forEach(x => { add(rack, cyl(.015, .015, 1.7), orR, x, .85, 0); add(rack, box(.06, .03, .5), orR, x, .015, 0); });
  add(rack, cyl(.015, .015, 1.4), orR, 0, 1.64, 0).rotation.z = PI2;
  [[-.5, 0x2a3a9a], [-.28, 0x8a5cff], [.5, 0x1c1c2a]].forEach(([x, c]) => add(rack, box(.2, .8, .12), M(c, { roughness: .95 }), x, 1.22, 0));

  // Table d'exposition : doré à elle
  const table = groupe(scene, 3, 0, -.6), orT = GOLD();
  add(table, box(1.8, .06, .9), M(0x5a3d2b, { roughness: .4 }), 0, .75, 0);
  [[-.8, -.38], [.8, -.38], [-.8, .38], [.8, .38]].forEach(([x, z]) => add(table, cyl(.03, .025, .75), orT, x, .375, z));

  return { table, rack, banc, portant, plante, lampe, etag };
}
