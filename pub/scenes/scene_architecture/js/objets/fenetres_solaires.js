/* 4. Fenêtres solaires invisibles et vitrages adaptatifs :
   l'UV et l'infrarouge sont captés vers les bords, la lumière visible traverse, la teinte s'adapte au soleil */
import * as THREE from 'three';
import { M, N, box, cyl, plan, add, groupe, tex, remplir, txtFit, ecran } from '../outils.js';
import { socle } from './socle.js';

export default {
  cle: 'fenetres', place: [2.6, 0, -1.2], vue: { cy: 1.05, h: 1.9, d: 3.2, a: -.2 },
  construire(anims){
    const g = new THREE.Group(), y0 = socle(g, 1.5, .4, .7, 'FENÊTRES SOLAIRES', 'UV + infrarouge → électricité');
    const GW = .9, GH = 1.3, GY = y0 + .1 + GH / 2, GX = -.15;
    const alu = M(0x2b2f34, { metalness: .8, roughness: .35 });

    // Cadre aluminium + bandes photovoltaïques sur les bords du verre
    [[GW + .1, .05, 0, GH / 2 + .025], [GW + .1, .05, 0, -GH / 2 - .025], [.05, GH, GW / 2 + .025, 0], [.05, GH, -GW / 2 - .025, 0]].forEach(([w, h, x, y]) => add(g, box(w, h, .09), alu, GX + x, GY + y, 0));
    const pv = M(0x14306e, { metalness: .6, roughness: .25, emissive: 0x0a1a44, emissiveIntensity: .5 });
    [[GW, .04, 0, GH / 2 - .02], [GW, .04, 0, -GH / 2 + .02], [.04, GH, GW / 2 - .02, 0], [.04, GH, -GW / 2 + .02, 0]].forEach(([w, h, x, y]) => add(g, box(w, h, .03), pv, GX + x, GY + y, 0));
    // Pieds
    [-1, 1].forEach(s => add(g, box(.05, .1, .3), alu, GX + s * (GW / 2 + .02), y0 + .05, 0));

    // Vitrage (clair) + calque teinté (électrochrome) dont l'opacité varie avec le soleil
    add(g, plan(GW - .02, GH - .02), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .16, roughness: .05, metalness: .3, side: THREE.DoubleSide, depthWrite: false }), GX, GY, 0);
    const teinte = add(g, plan(GW - .02, GH - .02), new THREE.MeshStandardMaterial({ color: 0x0b2a55, transparent: true, opacity: .05, roughness: .2, side: THREE.DoubleSide, depthWrite: false }), GX, GY, .004);

    // Soleil + rayons : visible (jaune, traverse), UV (violet) et IR (rouge) captés
    const soleil = add(g, new THREE.SphereGeometry(.09, 24, 16), N(0xffd95f, 2.4), GX - .75, GY + .85, .45);
    const rayon = (col, dy) => { const a = soleil.position, b = new THREE.Vector3(GX + dy * .3, GY + dy, 0), d = b.clone().sub(a), L = d.length();
      const m = add(g, cyl(.004, .004, L), N(col, 1.2), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return [a, b]; };
    const traj = [[0xfff2a8, .15], [0xfff2a8, -.2], [0xb06bff, .45], [0xff4a4a, -.45]].map(([c, dy]) => ({ c, seg: rayon(c, dy) }));
    // Photons qui voyagent le long des rayons ; UV/IR sont ensuite guidés vers le bord
    const photons = [];
    traj.forEach((tr, i) => [0, 1, 2].forEach(j => photons.push({ m: add(g, new THREE.SphereGeometry(.014, 8, 6), N(tr.c, 2.5), 0, 0, 0), tr, off: j / 3, vers: i >= 2 })));
    // Électrons le long des fils vers l'ampoule
    const ampoule = add(g, new THREE.SphereGeometry(.07, 20, 14), new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffd95f, emissiveIntensity: .3 }), GX + GW / 2 + .45, y0 + .55, 0);
    add(g, cyl(.01, .01, .3), alu, GX + GW / 2 + .45, y0 + .3, 0); add(g, cyl(.05, .05, .04), alu, GX + GW / 2 + .45, y0 + .45, 0);
    const fil = [new THREE.Vector3(GX + GW / 2, GY - GH / 2 + .02, .03), new THREE.Vector3(GX + GW / 2 + .45, y0 + .4, .03)];
    add(g, cyl(.006, .006, fil[0].distanceTo(fil[1])), M(0xff8a1f, { roughness: .4 }), (fil[0].x + fil[1].x) / 2, (fil[0].y + fil[1].y) / 2, .03).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fil[1].clone().sub(fil[0]).normalize());
    const electrons = [0, 1, 2, 3].map(() => add(g, new THREE.SphereGeometry(.012, 8, 6), N(0x5fffd0, 2.5), 0, 0, 0));

    // Petit écran d'état
    const ec = tex(200, 64, (c, w, h) => { remplir(c, w, h, '#0e1418'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.textAlign = 'center'; txtFit(c, 'Verre transparent', 100, 26, 16, 'bold Arial', '#fff', w - 20); txtFit(c, 'teinte auto · énergie captée', 100, 48, 13, 'Arial', '#5fd38d', w - 20); });
    ecran(g, plan(.5, .16), ec, GX + GW / 2 + .45, y0 + .08 + .6 + .3, 0);

    anims.push(t => {
      teinte.material.opacity = .05 + .3 * (.5 + .5 * Math.sin(t * .5));          // vitrage adaptatif
      ampoule.material.emissiveIntensity = .4 + 1.6 * (.5 + .5 * Math.sin(t * .5 + .8));
      photons.forEach(p => {
        const q = (t * .35 + p.off) % 1, [a, b] = p.tr.seg;
        if (!p.vers || q < .6) p.m.position.lerpVectors(a, b, p.vers ? q / .6 : q);
        else { const e = new THREE.Vector3(GX + (b.y > GY ? -1 : 1) * (GW / 2 - .02), GY + (b.y > GY ? 1 : -1) * (GH / 2 - .02), .01); p.m.position.lerpVectors(b, e, (q - .6) / .4); }
      });
      electrons.forEach((e, i) => { const q = (t * .5 + i / 4) % 1; e.position.lerpVectors(fil[0], fil[1], q); });
    });
    return g;
  },
};
