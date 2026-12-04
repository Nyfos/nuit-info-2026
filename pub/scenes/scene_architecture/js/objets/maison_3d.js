/* 1. Impression 3D de maisons habitables : le robot dépose le mur couche par couche */
import * as THREE from 'three';
import { M, N, box, cyl, add, groupe, PI2 } from '../outils.js';
import { socle } from './socle.js';

export default {
  cle: 'maison_3d', place: [-3.6, 0, -1.3], vue: { cy: 1.0, h: 1.9, d: 3.2, a: .2 },
  construire(anims){
    const g = new THREE.Group(), y0 = socle(g, 1.5, .5, 1.5, 'IMPRESSION 3D', '< 48 h  ·  -60 % de déchets');
    const NB = 16, HC = .045, R = .42, TUBE = .024, PAS = .55, PAUSE = 3.2;
    const terre = [0xb8a58a, 0xc2ae92];
    const gaps = [{ c: PI2, w: .75 }, { c: Math.PI, w: .6 }];          // porte (devant, +z) et fenêtre (gauche)
    const rayon = i => { const u = i / (NB + 2); return R * Math.sqrt(1 - u * u); };

    add(g, cyl(R + .02, R + .02, .02, 48), M(0x8f8e88, { roughness: .95 }), 0, y0 + .01, 0);   // dalle
    const couches = [];
    for (let i = 0; i < NB; i++) {
      const cg = groupe(g, 0, y0 + .02 + HC * (i + .5), 0), mat = M(terre[i % 2], { roughness: 1 });
      const trous = [i < 8 ? gaps[0] : null, i >= 6 && i < 9 ? gaps[1] : null].filter(Boolean).sort((a, b) => a.c - b.c);
      const arcs = trous.length ? trous.map((t, k) => {
        const n = trous[(k + 1) % trous.length], s = t.c + t.w / 2; let e = n.c - n.w / 2; if (e <= s) e += Math.PI * 2; return [s, e - s];
      }) : [[0, Math.PI * 2]];
      arcs.forEach(([s, a]) => { const m = add(cg, new THREE.TorusGeometry(rayon(i), TUBE, 8, 56, a), mat); m.rotation.set(PI2, 0, s); });
      cg.visible = false; couches.push(cg);
    }

    // Portique : 4 poteaux, 2 rails, poutre mobile, chariot et buse
    const acier = M(0xff8a1f, { roughness: .45, metalness: .5 }), HP = 1.72;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(g, cyl(.016, .016, HP - y0), acier, sx * .62, y0 + (HP - y0) / 2, sz * .62));
    [-1, 1].forEach(sx => add(g, box(.04, .04, 1.3), acier, sx * .62, HP, 0));
    const poutre = groupe(g, 0, HP, 0); add(poutre, box(1.3, .04, .05), M(0x2b2f34, { metalness: .7, roughness: .4 }));
    const chariot = groupe(poutre, 0, 0, 0); add(chariot, box(.1, .07, .09), acier, 0, -.03, 0);
    const tige = add(chariot, cyl(.008, .008, 1), M(0x9a9ab8, { metalness: .9, roughness: .3 }), 0, -.5, 0);
    const bec = add(chariot, new THREE.SphereGeometry(.022, 12, 8), N(0xff8a1f, 2), 0, -.5, 0);

    anims.push(t => {
      const T = NB * PAS + PAUSE, c = t % T, nb = c < NB * PAS ? Math.floor(c / PAS) + 1 : NB;
      couches.forEach((cg, i) => { cg.visible = i < nb; });
      const fini = c >= NB * PAS, i = nb - 1, r = rayon(i), ph = t * 2.4;
      const x = fini ? 0 : r * Math.cos(ph), z = fini ? 0 : r * Math.sin(ph), yb = fini ? y0 + 1.0 : y0 + .02 + HC * (i + 1);
      poutre.position.z += (z - poutre.position.z) * .25; chariot.position.x += (x - chariot.position.x) * .25;
      const L = HP - yb; tige.scale.y = L; tige.position.y = -L / 2; bec.position.y = -L;
    });
    return g;
  },
};
