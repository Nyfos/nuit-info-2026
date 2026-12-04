/* 5. Avancées dans le traitement des maladies (Alzheimer) : un cerveau dont un hémisphère est nettoyé de ses plaques, et l'IRM qui le montre. */
import * as THREE from 'three';
import { M, N, ALU, ANTHRACITE, box, cyl, sph, plan, add, groupe, ecran, texVivante, remplir, txt, socle, PI2 } from '../outils.js';

/* Hémisphère cérébral : sphère plissée par du bruit, face médiane aplatie. side = -1 (gauche de l'écran) ou +1 */
function hemisphere(side){
  const geo = new THREE.SphereGeometry(1, 64, 48), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 9 + 1) * Math.sin(v.y * 9 + 2) * Math.sin(v.z * 9 + 3) + .5 * Math.sin(v.x * 17 + v.y * 5) * Math.sin(v.z * 15 + v.y * 7);
    v.multiplyScalar(1 + .07 * n);
    v.x = side > 0 ? Math.max(v.x, .03) : Math.min(v.x, -.03);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
const SX = .105, SY = .095, SZ = .16;                 // dimensions d'un hémisphère
/* Points répartis sur la surface d'un hémisphère (déterministe) : renvoie des positions dans le repère du cerveau */
function surface(side, n, offset = 0){
  const pts = [];
  for (let i = 0; i < n; i++) {
    const th = (i + offset) * 2.39996, y = .9 - ((i * 37 + offset * 11) % 100) / 100 * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y));
    const x = Math.abs(Math.cos(th) * r) * side + side * .1, z = Math.sin(th) * r;
    const d = new THREE.Vector3(x, y, z).normalize();
    pts.push(new THREE.Vector3(d.x * SX * 1.03, d.y * SY * 1.03, d.z * SZ * 1.03));
  }
  return pts;
}

export default {
  cle: 'alzheimer', place: [3.3, 0, -1.5], vue: { cy: 1.1, h: 1.8, d: 3.0, a: -.1 },
  construire(anims){
    const g = new THREE.Group();
    const alu = ALU(), noir = ANTHRACITE();

    // Piédestal + tige
    socle(g, .3, .85, 0xb084ff);
    add(g, cyl(.015, .015, .12), alu, 0, .91, 0);

    // Cerveau : à gauche l'hémisphère malade (grisé, plaques), à droite l'hémisphère sain (rose, neurones actifs)
    const cerveau = groupe(g, 0, 1.12, 0);
    add(cerveau, hemisphere(-1), M(0x9a8f96, { roughness: .75 }), 0, 0, 0).scale.set(SX, SY, SZ);
    add(cerveau, hemisphere(1), M(0xf0a8b4, { roughness: .5, clearcoat: .4 }), 0, 0, 0).scale.set(SX, SY, SZ);
    add(cerveau, cyl(.03, .04, .09), M(0xd9a0a8, { roughness: .6 }), 0, -.1, -.06).rotation.x = .5;      // tronc cérébral
    const plaque = M(0x4a1f4f, { roughness: .8 });
    surface(-1, 34).forEach((p, i) => add(cerveau, sph(.009 + (i % 3) * .004, 10, 8), plaque, p.x, p.y, p.z));
    const neurones = surface(1, 26, 3).map((p, i) => ({ m: add(cerveau, sph(.007, 8, 6), N(0x5fffd0, 2.4), p.x, p.y, p.z), i }));
    // Anticorps thérapeutiques (petits « Y ») qui tournent autour de l'hémisphère malade
    const anticorps = [0, 1, 2, 3, 4].map(i => {
      const y = groupe(cerveau, 0, 0, 0), mat = N(0xffd95f, 1.8);
      add(y, cyl(.0022, .0022, .022), mat, 0, -.011, 0);
      [-1, 1].forEach(s => add(y, cyl(.0022, .0022, .018), mat, s * .007, .008, 0).rotation.z = -s * .6);
      return { y, a: i * 1.26 };
    });
    // Anneau de balayage (IRM)
    const scan = add(g, new THREE.TorusGeometry(.24, .004, 8, 56), N(0x3fc8ff, 2.2), 0, 1.12, 0); scan.rotation.x = PI2;
    anims.push(t => {
      cerveau.rotation.y = Math.sin(t * .4) * .5;
      neurones.forEach(({ m, i }) => m.scale.setScalar(.6 + .8 * Math.abs(Math.sin(t * 2.2 + i * 1.7))));
      anticorps.forEach(({ y, a }) => { const th = a + t * 1.1; y.position.set(-.1 + Math.cos(th) * .11, Math.sin(th * 1.5) * .09, Math.sin(th) * .19); y.rotation.set(th, th * .7, th * .4); });
      scan.position.y = 1.12 + Math.sin(t * .8) * .12;
    });

    // Écran d'IRM derrière : les plaques disparaissent après traitement (boucle de 12 s)
    const taches = [];
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(((i * 37) % 100) / 100) * .82; taches.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: ((i * 53) % 100) / 100 }); }
    const irm = texVivante(384, 240, (c, w, h, t) => {
      remplir(c, w, h, '#06121c');
      txt(c, 'IRM · PLAQUES AMYLOÏDES', 12, 22, 'bold 15px sans-serif', '#5fffd0');
      const p = Math.min(1, ((t % 12) - 1) / 8), pp = Math.max(0, p);
      [[100, 'AVANT', 0], [284, 'APRÈS TRAITEMENT', pp]].forEach(([cx, nom, k]) => {
        c.fillStyle = '#25343f'; c.beginPath(); c.ellipse(cx, 120, 70, 78, 0, 0, 7); c.fill();
        c.strokeStyle = '#3d5463'; c.lineWidth = 2;
        for (let j = 0; j < 7; j++) { c.beginPath(); c.arc(cx + (j - 3) * 14, 120, 28 + (j % 3) * 14, 0.4 + j, 2.2 + j); c.stroke(); }
        taches.forEach(({ x, y, s }) => { if (s >= 1 - k * .85) return; c.fillStyle = 'rgba(255,90,154,.9)'; c.beginPath(); c.arc(cx + x * 62, 120 + y * 70, 4 + s * 3, 0, 7); c.fill(); });
        c.textAlign = 'center'; txt(c, nom, cx, 220, 'bold 13px sans-serif', '#cdeeff'); c.textAlign = 'left';
      });
      txt(c, 'Charge amyloïde : −' + Math.round(pp * 72) + ' %', 12, 44, '13px sans-serif', '#ff9fc8');
    });
    anims.push(t => irm.maj(t));
    add(g, cyl(.015, .015, 1.5), alu, 0, .75, -.47);
    add(g, box(1.0, .66, .03), noir, 0, 1.8, -.46);
    ecran(g, plan(.94, .6), irm.map, 0, 1.8, -.442);
    return g;
  },
};
