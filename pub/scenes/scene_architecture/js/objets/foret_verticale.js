/* 2. Forêts verticales : deux tours couvertes d'arbres ; le CO₂ entre, l'oxygène sort */
import * as THREE from 'three';
import { M, N, box, add, groupe } from '../outils.js';
import { socle } from './socle.js';

export default {
  cle: 'foret', place: [-1.5, 0, -1.5], vue: { cy: 1.15, h: 2.3, d: 3.9, a: .15 },
  construire(anims){
    const g = new THREE.Group(), y0 = socle(g, 1.5, .4, 1.0, 'FORÊTS VERTICALES', 'S. Boeri  ·  Milan');
    const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const verre = M(0x5d7d99, { metalness: .6, roughness: .15, envMapIntensity: 1.2 }), dalle = M(0xe8e6df, { roughness: .8 });
    const tours = [{ x: -.3, w: .36, n: 15 }, { x: .3, w: .34, n: 10 }], PAS = .11;
    const spots = [];                                                   // [x, y, z, rayon] de chaque touffe
    tours.forEach((T, k) => {
      const H = T.n * PAS, d = T.w;
      add(g, box(T.w, H, d), verre, T.x, y0 + H / 2, 0);
      for (let f = 0; f < T.n; f++) {
        const y = y0 + (f + 1) * PAS - .01;
        add(g, box(T.w + .07, .018, d + .07), dalle, T.x, y, 0);       // balcon-jardinière
        for (let s = 0; s < 4; s++) for (let j = 0; j < 3; j++) {
          const a = (j - 1) * T.w * .32, off = (T.w + .07) / 2, id = k * 1000 + f * 12 + s * 3 + j, r = .032 + rnd(id) * .03;
          const p = s < 2 ? [T.x + (s ? 1 : -1) * off, y + .03 + rnd(id + 1) * .04, a] : [T.x + a, y + .03 + rnd(id + 1) * .04, (s === 2 ? 1 : -1) * (d + .07) / 2];
          spots.push([...p, r, id]);
        }
      }
      for (let j = 0; j < 5; j++) spots.push([T.x + (rnd(k * 50 + j) - .5) * T.w * .7, y0 + H + .05, (rnd(k * 70 + j) - .5) * d * .7, .06, 9000 + k * 10 + j]);   // toit
    });
    const feuilles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M(0xffffff, { roughness: .85, flatShading: true }), spots.length);
    const m4 = new THREE.Matrix4(), vert = [0x2f8f4e, 0x3fae62, 0x1f6f45, 0x5fbf6a, 0x2a7a3f];
    spots.forEach(([x, y, z, r, id], i) => {
      m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(r, r * 1.15, r)); feuilles.setMatrixAt(i, m4);
      feuilles.setColorAt(i, new THREE.Color(vert[id % vert.length]));
    });
    g.add(feuilles);

    // CO₂ (gris) qui entre, oxygène (cyan) qui sort
    const co2 = [], o2 = [];
    for (let i = 0; i < 9; i++) {
      co2.push(add(g, new THREE.SphereGeometry(.022, 10, 8), M(0x4a4a4f, { roughness: .9 }), 0, 0, 0));
      o2.push(add(g, new THREE.SphereGeometry(.02, 10, 8), N(0x7fe9ff, 1.6), 0, 0, 0));
    }
    anims.push(t => {
      co2.forEach((m, i) => { const p = (t * .2 + i / 9) % 1; m.position.set(-1.05 + p * .6, y0 + .3 + rnd(i) * 1.3 + Math.sin(t + i) * .03, .35 + rnd(i + 20) * .3); m.scale.setScalar(1 - p * .9); });
      o2.forEach((m, i) => { const p = (t * .2 + i / 9) % 1; m.position.set(.5 + p * .55, y0 + .4 + rnd(i + 40) * 1.0 + p * .35, .3 + rnd(i + 60) * .3); m.scale.setScalar(Math.sin(p * Math.PI)); });
    });
    return g;
  },
};
