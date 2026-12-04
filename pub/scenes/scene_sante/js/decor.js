/* Décor d'arrière-plan (non cliquable). Renvoie les meubles utilisés par la caméra pour éviter les collisions. */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, VERRE, box, cyl, plan, add, groupe, ecran, tex, texVivante, disque, remplir, txt, PI2 } from './outils.js';

export function construireDecor(scene, anims){
  const alu = ALU();

  // Anneau holographique au sol (remplace le tapis)
  const holoSol = tex(512, 512, (g) => {
    g.translate(256, 256); g.strokeStyle = '#3fc8ff'; g.fillStyle = '#3fc8ff';
    [[240, 5, 1], [214, 2, .5], [150, 2, .4], [90, 3, .6]].forEach(([r, lw, a]) => { g.globalAlpha = a; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    g.globalAlpha = .8; g.lineWidth = 3;
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r1 = i % 6 ? 226 : 218; g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * 236, Math.sin(a) * 236); g.stroke(); }
    g.globalAlpha = .55; g.fillRect(-9, -54, 18, 108); g.fillRect(-54, -9, 108, 18);   // croix médicale centrale
    g.globalAlpha = .12; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill();
  });
  add(scene, new THREE.CircleGeometry(2.0, 64), new THREE.MeshBasicMaterial({ map: holoSol, transparent: true, toneMapped: false, depthWrite: false }), .1, .006, .4).rotation.x = -PI2;

  // Fenêtre sur la cité-hôpital de 2046
  const ciel = tex(512, 512, (g, w, h) => {
    g.scale(w / 256, h / 256);
    const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#5db4ee'); d.addColorStop(.65, '#b4e6fb'); d.addColorStop(1, '#eafcff'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    const so = g.createRadialGradient(60, 50, 4, 60, 50, 60); so.addColorStop(0, 'rgba(255,252,220,1)'); so.addColorStop(.3, 'rgba(255,246,200,.8)'); so.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = so; g.fillRect(0, 0, 256, 256);
    disque(g, 60, 50, 14, '#fffde8');                                                                                // soleil
    g.fillStyle = 'rgba(255,255,255,.9)';
    [[130, 50, 22], [160, 44, 16], [210, 70, 20], [40, 100, 14], [100, 104, 18]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.6, r * .5, 0, 0, 7); g.fill(); });   // nuages
    g.fillStyle = '#b9d3e6'; [[0, 150, 30], [28, 130, 26], [54, 158, 34], [88, 140, 28], [116, 156, 30], [172, 148, 32], [204, 134, 28], [232, 158, 30]].forEach(([x, y, bw]) => g.fillRect(x, y, bw, 256 - y));   // immeubles lointains
    g.fillStyle = '#f4fbfd'; g.fillRect(138, 70, 30, 186); g.fillRect(146, 56, 14, 16);                             // tour de l'hôpital
    g.fillStyle = '#ff5a5f'; g.fillRect(150, 40, 6, 22); g.fillRect(145, 46, 16, 6);                                // croix au sommet
    g.fillStyle = 'rgba(63,184,201,.7)'; for (let y = 82; y < 250; y += 14) g.fillRect(142, y, 22, 5);              // baies vitrées
    const proches = [[8, 176], [44, 150], [84, 184], [180, 156], [214, 180]];
    g.fillStyle = '#7ea5bf'; proches.forEach(([x, y]) => g.fillRect(x, y, 34, 256 - y));                            // immeubles proches
    g.fillStyle = 'rgba(235,248,255,.85)'; proches.forEach(([x, y]) => { for (let wy = y + 8; wy < 250; wy += 12) for (let wx = x + 5; wx < x + 30; wx += 10) g.fillRect(wx, wy, 5, 6); });
    g.fillStyle = '#3fae75'; proches.forEach(([x, y]) => { g.fillRect(x + 2, y - 5, 30, 5); for (let ty = y + 20; ty < 250; ty += 36) g.fillRect(x - 2, ty, 38, 3); });   // toits et terrasses végétalisés
    g.fillStyle = '#34495e'; [[100, 90], [196, 104], [30, 76], [235, 60]].forEach(([x, y]) => { g.fillRect(x, y, 5, 2); g.fillRect(x - 2, y - 1, 9, 1); });   // drones médicaux
  });
  ecran(scene, plan(1.8, 1.6), ciel, -1.2, 1.9, -2.98);
  [[1.9, .08, 0, .84], [1.9, .08, 0, -.84], [.08, 1.6, .91, 0], [.08, 1.6, -.91, 0], [.04, 1.6, 0, 0], [1.8, .04, 0, 0]].forEach(([w, hh, x, y]) => add(scene, box(w, hh, .08), alu, -1.2 + x, 1.9 + y, -2.95));

  // Néon : croix médicale dans un anneau + "2046"
  add(scene, new THREE.TorusGeometry(.5, .018, 16, 64), N(0xff5a5f), 1.5, 2.4, -2.92);
  add(scene, new THREE.TorusGeometry(.38, .014, 16, 64), N(0x5fffd0), 1.5, 2.4, -2.92);
  add(scene, box(.1, .32, .02), N(0x5fffd0, 3), 1.5, 2.55, -2.9); add(scene, box(.32, .1, .02), N(0x5fffd0, 3), 1.5, 2.55, -2.9);
  const n2046 = tex(256, 128, (g) => { g.font = 'bold 80px "Avenir Next", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#5fffd0'; g.shadowBlur = 18; g.fillStyle = '#e4fff8'; g.fillText('2046', 128, 68); });
  ecran(scene, plan(.5, .25), n2046, 1.5, 2.2, -2.9, { transparent: true, toneMapped: false });

  // Moniteur d'électrocardiogramme (animé)
  const ecg = texVivante(256, 160, (g, w, h, t) => {
    remplir(g, w, h, '#031a1c'); g.strokeStyle = 'rgba(95,255,208,.12)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const gs = (p, c, s) => Math.exp(-(((p - c) / s) ** 2));
    g.strokeStyle = '#5fffd0'; g.lineWidth = 2.5; g.shadowColor = '#5fffd0'; g.shadowBlur = 6; g.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const p = (((x / w) * 2.2 - t * .55) % 1 + 1) % 1;
      const v = .12 * gs(p, .15, .035) - .1 * gs(p, .27, .012) + 1 * gs(p, .3, .012) - .28 * gs(p, .33, .012) + .22 * gs(p, .55, .06);
      const y = h * .6 - v * h * .42; x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke(); g.shadowBlur = 0;
    g.textBaseline = 'top'; txt(g, '72', 8, 6, 'bold 34px sans-serif', '#ff5a5f'); txt(g, '♥ BPM', 54, 22, '13px sans-serif', '#ff5a5f');
    txt(g, 'SpO2 99%', 180, 8, '13px sans-serif', '#9fffe8'); txt(g, 'CONSTANTES : OK', 8, h - 20, '12px sans-serif', '#9fffe8');
  });
  anims.push(t => ecg.maj(t));
  add(scene, box(.95, .62, .05), ANTHRACITE(), 3.0, 2.55, -2.955);
  ecran(scene, plan(.86, .54), ecg.map, 3.0, 2.55, -2.925);

  // Écran de séquençage ADN (fixe)
  const adn = tex(256, 160, (g, w, h) => {
    remplir(g, w, h, '#06141f');
    for (let x = 6; x < w - 6; x += 5) {
      const a = x * .09, y1 = h * .5 + Math.sin(a) * 38, y2 = h * .5 - Math.sin(a) * 38, c = ['#ff5a5f', '#5fffd0', '#3fa8ff', '#ffd95f'][(x / 5 | 0) % 4];
      g.strokeStyle = 'rgba(180,230,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke();
      disque(g, x, y1, 3.2, c); disque(g, x, y2, 3.2, '#e8fbff');
    }
    txt(g, 'GÉNOME · SÉQUENÇAGE 10 min', 8, 14, 'bold 11px sans-serif', '#9fffe8');
  });
  add(scene, box(.95, .62, .05), ANTHRACITE(), 4.0, 2.55, -2.955);
  ecran(scene, plan(.86, .54), adn, 4.0, 2.55, -2.925);

  // Étagère de fioles colorées
  const etag = groupe(scene, -4.55, 0, -2.75), blanc = BLANC();
  [-.45, .45].forEach(x => add(etag, box(.04, 2.2, .4), blanc, x, 1.1, 0));
  const liquides = [0xff5a5f, 0x5fffd0, 0x3fa8ff, 0xffd95f, 0xb084ff];
  for (let i = 0; i < 5; i++) {
    add(etag, box(.94, .04, .4), blanc, 0, .02 + i * .52, 0);
    for (let j = 0; j < 4; j++) {
      const x = -.33 + j * .22, y = .04 + i * .52, c = liquides[(i + j) % 5], h = .2 + ((i + j) % 3) * .06;
      add(etag, cyl(.06, .06, h), VERRE(c, .45), x, y + h / 2, 0);
      add(etag, cyl(.062, .062, .03), alu, x, y + h + .015, 0);
    }
  }

  // Plante
  const plante = groupe(scene, 4.5, 0, -1.4);
  add(plante, cyl(.22, .16, .4), BLANC(), 0, .2, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(plante, new THREE.ConeGeometry(.05, .6, 6), M(0x2f8f4e, { roughness: .7 }), Math.cos(a) * .1, .7, Math.sin(a) * .1).rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }

  // Potence à perfusion (poche lumineuse)
  const potence = groupe(scene, 2.3, 0, -2.3);
  add(potence, cyl(.17, .19, .035), alu, 0, .018, 0); add(potence, cyl(.012, .012, 1.9), alu, 0, .97, 0);
  add(potence, box(.4, .015, .015), alu, 0, 1.9, 0);
  add(potence, new THREE.BoxGeometry(.14, .22, .035), new THREE.MeshStandardMaterial({ color: 0x5fffd0, emissive: 0x2fe0b0, emissiveIntensity: 1.1, transparent: true, opacity: .85, roughness: .3 }), -.12, 1.74, 0);
  add(potence, cyl(.004, .004, .55), VERRE(0xffffff, .6), -.12, 1.36, 0);
  add(potence, cyl(.015, .015, .08), VERRE(0xdff8ff, .5), -.12, 1.2, 0);

  // Banc d'attente
  const banc = groupe(scene, -.6, 0, 2.6), coussin = M(0x1f9ea8, { roughness: .9 }); banc.rotation.y = .2;
  add(banc, box(1.4, .12, .5), blanc, 0, .4, 0); add(banc, box(1.34, .08, .46), coussin, 0, .5, 0); add(banc, box(1.4, .36, .08), coussin, 0, .72, -.22);
  [[-.6, -.2], [.6, -.2], [-.6, .2], [.6, .2]].forEach(([x, z]) => add(banc, cyl(.025, .02, .35), alu, x, .175, z));

  // Chariot médical
  const chariot = groupe(scene, -.7, 0, -2.5);
  add(chariot, box(.8, .62, .5), blanc, 0, .45, 0); add(chariot, box(.86, .04, .56), ANTHRACITE(), 0, .78, 0);
  [.58, .45, .32].forEach(y => { add(chariot, box(.7, .01, .01), ANTHRACITE(), 0, y, .252); add(chariot, box(.16, .025, .02), alu, 0, y + .05, .26); });   // tiroirs
  [[-.35, -.2], [.35, -.2], [-.35, .2], [.35, .2]].forEach(([x, z]) => add(chariot, cyl(.04, .04, .05), ANTHRACITE(), x, .06, z).rotation.z = PI2);
  [0xff5a5f, 0x5fffd0, 0x3fa8ff].forEach((c, i) => { add(chariot, cyl(.03, .03, .1), VERRE(c, .5), -.25 + i * .08, .85, .1); add(chariot, cyl(.032, .032, .02), alu, -.25 + i * .08, .91, .1); });
  const tablette = add(chariot, box(.3, .02, .2), ANTHRACITE(), .2, .81, 0); tablette.rotation.x = -.12;
  add(chariot, plan(.27, .17), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, toneMapped: false }), .2, .822, 0).rotation.set(-PI2 - .12, 0, 0);

  return { etag, plante, potence, banc, chariot };
}
