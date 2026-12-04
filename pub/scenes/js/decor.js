/* Décor d'arrière-plan (non cliquable). Renvoie les éléments utilisés par la caméra (obstacles) et l'assombrissement. */
import * as THREE from 'three';
import { M, N, box, cyl, sph, plan, add, groupe, ecran, tex, disque, ponctuelle, PI2 } from './outils.js';

export function construireDecor(scene){
  const acier = () => M(0x3a3f45, { metalness: .8, roughness: .4 }), orange = M(0xff8a1f, { roughness: .5 });

  // Tapis technique (grand rond sombre cerclé d'orange)
  add(scene, new THREE.CircleGeometry(2.2, 64), M(0x2c3036, { roughness: 1 }), 0, .005, .6).rotation.x = -PI2;
  add(scene, new THREE.RingGeometry(2.05, 2.15, 64), orange, 0, .008, .6).rotation.x = -PI2;

  // Fenêtre sur la ville de 2046 (tours végétalisées, flotteurs, panneaux solaires)
  const ciel = tex(512, 512, (g, w, h) => {
    g.scale(w / 256, h / 256);
    const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#4aa0e8'); d.addColorStop(.7, '#a8dafb'); d.addColorStop(1, '#eaf7ff'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    disque(g, 60, 45, 15, '#fffbe0');
    g.fillStyle = 'rgba(255,255,255,.9)'; [[150, 50, 22], [200, 80, 16], [90, 90, 18]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.6, r * .5, 0, 0, 7); g.fill(); });
    g.fillStyle = '#9fb7cf'; [[0, 140, 34], [34, 115, 28], [68, 150, 36], [108, 125, 30], [142, 150, 34], [180, 118, 30], [214, 145, 42]].forEach(([x, y, bw]) => g.fillRect(x, y, bw, 256 - y));
    const tours = [[12, 150], [56, 95], [100, 165], [146, 110], [192, 160]];
    g.fillStyle = '#6d8296'; tours.forEach(([x, y]) => g.fillRect(x, y, 36, 256 - y));
    for (const [x, y] of tours) for (let wy = y + 6; wy < 250; wy += 14) for (const wx of [x + 2, x + 22]) { g.fillStyle = '#3fa56b'; g.beginPath(); g.arc(wx + 6, wy + 4, 6, 0, 7); g.fill(); g.fillStyle = '#2d7d50'; g.beginPath(); g.arc(wx + 9, wy + 6, 4, 0, 7); g.fill(); }
    g.fillStyle = '#2f5d8a'; g.fillRect(0, 232, 256, 24);                         // eau
    g.fillStyle = '#f0e6d2'; [[30, 226], [90, 228], [170, 226]].forEach(([x, y]) => { g.fillRect(x, y, 22, 8); g.fillStyle = '#c8553d'; g.fillRect(x, y - 4, 22, 4); g.fillStyle = '#f0e6d2'; });  // maisons flottantes
  });
  const wx = 4, wy = 1.9;
  ecran(scene, plan(1.8, 1.6), ciel, wx, wy, -2.98);
  const cadre = acier();
  [[1.9, .08, 0, .84], [1.9, .08, 0, -.84], [.08, 1.6, .91, 0], [.08, 1.6, -.91, 0], [.04, 1.6, 0, 0]].forEach(([w, hh, x, y]) => add(scene, box(w, hh, .08), cadre, wx + x, wy + y, -2.95));

  // Panneau lumineux « 2046 »
  add(scene, new THREE.TorusGeometry(.45, .018, 16, 64), N(0xff8a1f), 0, 2.65, -2.92);
  add(scene, new THREE.TorusGeometry(.33, .014, 16, 64), N(0x5fd38d), 0, 2.65, -2.92);
  const n2046 = tex(256, 128, (g) => { g.font = 'bold 84px Arial Narrow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#5fd38d'; g.shadowBlur = 18; g.fillStyle = '#e6fff0'; g.fillText('2046', 128, 66); });
  ecran(scene, plan(.5, .25), n2046, 0, 2.65, -2.9, { transparent: true, toneMapped: false });

  // Plans encadrés (élévations dessinées)
  [[-3.6, 0x1e5bb8], [-1.5, 0x1e5bb8], [1.6, 0x1e5bb8]].forEach(([x], k) => {
    add(scene, box(.9, .62, .04), M(0x20242a, { roughness: .5 }), x, 2.65, -2.96);
    const plans = tex(180, 124, (g, w, h) => {
      g.fillStyle = '#1e56a8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
      for (let i = 0; i < w; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let j = 0; j < h; j += 12) { g.beginPath(); g.moveTo(0, j); g.lineTo(w, j); g.stroke(); }
      g.strokeStyle = '#fff'; g.lineWidth = 2;
      if (k === 0) { g.strokeRect(30, 40, 120, 60); g.beginPath(); g.moveTo(24, 40); g.lineTo(90, 12); g.lineTo(156, 40); g.stroke(); g.strokeRect(80, 66, 20, 34); }
      else if (k === 1) { [[30, 20], [70, 40], [110, 8]].forEach(([x, y]) => g.strokeRect(x, y, 34, h - y - 10)); }
      else { g.beginPath(); g.arc(90, 62, 44, Math.PI, 0); g.lineTo(134, 104); g.lineTo(46, 104); g.closePath(); g.stroke(); g.beginPath(); g.arc(90, 62, 22, Math.PI, 0); g.stroke(); }
    });
    ecran(scene, plan(.8, .54), plans, x, 2.65, -2.935);
  });

  // Colonnes de béton à bande orange
  const colonnes = groupe(scene, 0, 0, 0), beton = M(0x8f8e88, { roughness: .95 });
  [-2.55, 1.5].forEach(x => { add(colonnes, box(.36, 3.2, .36), beton, x, 1.6, -2.78); add(colonnes, box(.38, .12, .38), orange, x, .9, -2.78); });

  // Casques de chantier sur un râtelier (mur gauche)
  const casques = groupe(scene, -4.9, 0, 1.0); casques.rotation.y = PI2;
  add(casques, box(1.4, .08, .05), acier(), 0, 1.7, 0);
  [0xffc21a, 0xffffff, 0xff8a1f, 0x5fd38d, 0xffc21a].forEach((c, i) => {
    const h = add(casques, new THREE.SphereGeometry(.12, 20, 12, 0, 7, 0, 1.7), M(c, { roughness: .4 }), -.55 + i * .275, 1.55, .08); h.rotation.x = .1;
    add(casques, box(.3, .015, .16), M(c, { roughness: .4 }), -.55 + i * .275, 1.545, .12);
  });

  // Maquette de ville sur socle
  const maquette = groupe(scene, -4.2, 0, 2.6);
  add(maquette, box(1.2, .75, 1.2), M(0x2a2d32, { roughness: .6 }), 0, .375, 0);
  add(maquette, box(1.14, .04, 1.14), M(0xe9e6df, { roughness: .8 }), 0, .77, 0);
  for (let i = 0; i < 24; i++) { const x = -.45 + (i % 5) * .22, z = -.45 + Math.floor(i / 5) * .22, hh = .08 + ((i * 37) % 11) / 11 * .32;
    add(maquette, box(.14, hh, .14), M(i % 4 === 0 ? 0x5fd38d : 0xf6f3ee, { roughness: .8 }), x, .79 + hh / 2, z); }

  // Table à dessin avec plans et lampe
  const table = groupe(scene, 4.2, 0, 1.0); table.rotation.y = -PI2;
  add(table, box(1.5, .06, .9), M(0xa9835a, { roughness: .5 }), 0, .85, 0).rotation.x = .12;
  [[-.65, -.3], [.65, -.3], [-.65, .3], [.65, .3]].forEach(([x, z]) => add(table, cyl(.03, .025, .85), acier(), x, .425, z));
  add(table, box(1.1, .005, .7), M(0x1e56a8, { roughness: .8 }), 0, .895, .02).rotation.x = .12;
  add(table, cyl(.02, .02, .5), acier(), -.6, 1.15, -.1); add(table, new THREE.ConeGeometry(.12, .16, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xffa54a, emissiveIntensity: 1.2, side: THREE.DoubleSide }), -.5, 1.42, -.1).rotation.z = 1.0;
  add(table, cyl(.05, .05, .7, 16), M(0xf2eee6, { roughness: .7 }), .1, .98, .1).rotation.z = PI2;

  // Banc en bois et acier
  const banc = groupe(scene, 0, 0, 3.1); banc.rotation.y = .05;
  add(banc, box(1.5, .07, .4), M(0xb98e5a, { roughness: .6 }), 0, .45, 0);
  [-.6, .6].forEach(x => add(banc, box(.06, .45, .36), acier(), x, .225, 0));

  // Plantes
  const plantes = groupe(scene, 0, 0, 0);
  [[4.5, -1.6], [-4.5, -2.2]].forEach(([x, z]) => {
    add(plantes, cyl(.24, .18, .45), M(0x6e6a63, { roughness: .9 }), x, .22, z);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; add(plantes, new THREE.ConeGeometry(.06, .8, 6), M(0x2f8f4e, { roughness: .7 }), x + Math.cos(a) * .1, .85, z + Math.sin(a) * .1).rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }
  });

  // Cônes de chantier
  const cones = groupe(scene, 0, 0, 0);
  [[-.9, 2.0], [3.2, 2.4], [-3.0, 1.4]].forEach(([x, z]) => { add(cones, new THREE.ConeGeometry(.12, .4, 20), orange, x, .2, z); add(cones, cyl(.075, .09, .06), M(0xf2f2f2), x, .22, z); add(cones, box(.3, .03, .3), orange, x, .015, z); });

  // Lampes suspendues
  const lampes = groupe(scene, 0, 0, 0);
  [[-3.6, -.8], [-1.5, -1], [.5, -1], [2.6, -.8]].forEach(([x, z]) => {
    add(lampes, cyl(.006, .006, .7), acier(), x, 3.0, z);
    add(lampes, new THREE.CylinderGeometry(.08, .22, .18, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2eee6, emissive: 0xffe3b0, emissiveIntensity: 1.4, side: THREE.DoubleSide }), x, 2.6, z);
  });

  return { table, banc, maquette, casques, colonnes, plantes, cones, lampes };
}
