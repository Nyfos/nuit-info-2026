/* 3. Interface cerveau-machine et exosquelette : un casque lit les signaux du cerveau, l'exosquelette fait marcher. */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, HOLO, box, cyl, sph, add, groupe, lathe, anneau, PI2 } from '../outils.js';

export default {
  cle: 'bci', place: [-1.9, 0, .1], vue: { cy: 1.15, h: 2.4, d: 4.0, a: .25 },
  construire(anims){
    const g = new THREE.Group();
    const peau = M(0xf0f3f5, { roughness: .45 }), noir = ANTHRACITE(), alu = ALU();
    const verte = () => N(0x5fffd0, 2.2);

    // Plateforme
    add(g, cyl(.45, .47, .05), BLANC(), 0, .025, 0); anneau(g, .45, .052, 0x5fffd0, 2, .01);

    // Bassin + barre de hanche
    add(g, box(.34, .14, .2), noir, 0, .98, 0); add(g, box(.46, .03, .05), alu, 0, .97, 0);

    // Jambes : cuisse fixe, tibia articulé au genou (les jambes font un pas l'une après l'autre)
    const tibias = [-1, 1].map(sx => {
      add(g, cyl(.055, .045, .43), peau, sx * .11, .735, 0);                       // cuisse
      add(g, cyl(.012, .012, .43), alu, sx * .19, .735, 0);                        // tige d'exosquelette (cuisse)
      add(g, cyl(.014, .014, .3), alu, sx * .16, .74, .08);                        // vérin
      [.82, .64].forEach(y => add(g, new THREE.TorusGeometry(.063, .012, 8, 24), noir, sx * .11, y, 0).rotation.x = PI2);   // sangles
      add(g, sph(.055, 20, 14), noir, sx * .11, .52, 0);                           // genou
      add(g, new THREE.TorusGeometry(.062, .01, 8, 24), verte(), sx * .11, .52, 0).rotation.y = PI2;
      const t = groupe(g, sx * .11, .52, 0);                                       // tibia (pivot au genou)
      add(t, cyl(.045, .032, .44), peau, 0, -.22, 0);
      add(t, cyl(.012, .012, .44), alu, sx * .08, -.22, 0);
      [-.1, -.3].forEach(y => add(t, new THREE.TorusGeometry(.05, .012, 8, 24), noir, 0, y, 0).rotation.x = PI2);
      add(t, box(.1, .05, .24), noir, 0, -.485, .05);                              // pied
      add(t, box(.08, .012, .2), verte(), 0, -.463, .05);                          // semelle lumineuse
      return t;
    });
    add(g, box(.46, .03, .05), alu, 0, .97, .05);

    // Torse + plastron + sac à dos de batterie + épaules
    add(g, lathe([[.16, .95], [.17, 1.05], [.15, 1.25], [.19, 1.45], [.18, 1.52], [.05, 1.58]], 36), peau).scale.z = .65;
    add(g, box(.3, .26, .04), noir, 0, 1.38, .12); add(g, box(.22, .015, .01), verte(), 0, 1.38, .142);
    add(g, box(.26, .36, .1), noir, 0, 1.3, -.14);
    [-1, 1].forEach(sx => add(g, box(.02, .28, .01), verte(), sx * .07, 1.3, -.195));
    add(g, box(.56, .03, .05), alu, 0, 1.5, 0);

    // Bras : bras fixe, avant-bras articulé au coude
    const avantBras = [-1, 1].map((sx, k) => {
      add(g, sph(.06, 20, 14), noir, sx * .27, 1.48, 0);
      add(g, cyl(.045, .04, .3), peau, sx * .28, 1.33, 0); add(g, cyl(.012, .012, .3), alu, sx * .34, 1.33, 0);
      add(g, new THREE.TorusGeometry(.05, .012, 8, 24), noir, sx * .28, 1.4, 0).rotation.x = PI2;
      add(g, sph(.045, 18, 12), noir, sx * .28, 1.18, 0);
      add(g, new THREE.TorusGeometry(.05, .009, 8, 24), verte(), sx * .28, 1.18, 0).rotation.y = PI2;
      const p = groupe(g, sx * .28, 1.18, 0);
      add(p, cyl(.04, .03, .28), peau, 0, -.14, 0); add(p, cyl(.012, .012, .28), alu, sx * .06, -.14, 0);
      add(p, sph(.037, 16, 12), noir, 0, -.31, 0);                                 // gant
      p.rotation.x = k ? -.35 : -.9;
      return p;
    });

    // Tête + casque cerveau-machine (arceaux, oreillettes, électrodes)
    add(g, cyl(.04, .045, .08), peau, 0, 1.62, 0);
    add(g, sph(.1, 28, 20), peau, 0, 1.73, 0).scale.set(1, 1.1, 1.05);
    add(g, new THREE.TorusGeometry(.116, .009, 8, 36, Math.PI), noir, 0, 1.73, 0);
    add(g, new THREE.TorusGeometry(.122, .009, 8, 36, Math.PI), noir, 0, 1.73, 0).rotation.y = PI2;
    [-1, 1].forEach(sx => { add(g, cyl(.032, .032, .035), noir, sx * .112, 1.73, 0).rotation.z = PI2; add(g, new THREE.TorusGeometry(.03, .005, 8, 20), verte(), sx * .13, 1.73, 0).rotation.y = PI2; });
    [.3, .5, .7].forEach(f => add(g, sph(.012, 10, 8), verte(), Math.cos(f * Math.PI) * .116, 1.73 + Math.sin(f * Math.PI) * .116, 0));
    [.3, .7].forEach(f => add(g, sph(.012, 10, 8), verte(), 0, 1.73 + Math.sin(f * Math.PI) * .122, Math.cos(f * Math.PI) * .122));

    // Cerveau holographique + signaux qui montent de la tête
    add(g, new THREE.CylinderGeometry(.12, .02, .3, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), 0, 2.0, 0);
    const cerveau = groupe(g, 0, 2.2, 0);
    add(cerveau, new THREE.IcosahedronGeometry(.1, 2), HOLO(0x3fc8ff, .6)).scale.set(1, .8, 1.25);
    add(cerveau, sph(.055, 16, 12), N(0x5fffd0, 1.6)).scale.set(1, .8, 1.25);
    const halo = add(g, new THREE.TorusGeometry(.18, .005, 8, 48), N(0x3fc8ff, 2), 0, 2.2, 0); halo.rotation.x = PI2;
    const signaux = [0, 1, 2, 3].map(() => add(g, sph(.009, 8, 6), N(0xffffff, 3), 0, 1.85, 0));
    anims.push(t => {
      cerveau.rotation.y = t * .6; halo.rotation.z = t * .8;
      signaux.forEach((s, i) => { const u = (t * .6 + i / 4) % 1; s.position.set(Math.sin(t * 3 + i * 1.7) * .03, 1.84 + u * .3, Math.cos(t * 3 + i * 1.7) * .03); s.scale.setScalar(1 - Math.abs(u - .5) * 1.2); });
      tibias[0].rotation.x = Math.max(0, Math.sin(t * 1.5)) * .55;
      tibias[1].rotation.x = Math.max(0, Math.sin(t * 1.5 + Math.PI)) * .55;
      avantBras[0].rotation.x = -.9 + .25 * Math.sin(t * 1.2);
      avantBras[1].rotation.x = -.35 + .15 * Math.sin(t * 1.2 + 1);
    });
    return g;
  },
};
