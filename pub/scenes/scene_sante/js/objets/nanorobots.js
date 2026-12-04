/* 2. Nanorobots et gélules intelligentes : des micro-robots circulent dans un vaisseau sanguin et attaquent une cellule malade. */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, VERRE, box, cyl, sph, plan, add, groupe, ecran, texVivante, remplir, txt, PI2 } from '../outils.js';

/* Un nanorobot : corps métallique, anneau lumineux, œil rouge, pattes en étoile. r = rayon du corps. */
function robot(r, alu){
  const g = new THREE.Group();
  add(g, sph(r, 20, 14), M(0xe6f7f4, { metalness: .7, roughness: .25, envMapIntensity: 1 }));
  add(g, new THREE.TorusGeometry(r * 1.01, r * .14, 8, 28), N(0x5fffd0, 2));
  add(g, sph(r * .32, 12, 8), N(0xff5a5f, 2.5), 0, r * .15, r * .92);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    add(g, cyl(r * .08, r * .05, r * 1.5, 6), alu, Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, 0).rotation.z = a - PI2;
  }
  return g;
}

/* Une gélule intelligente posée à plat : moitié blanche, moitié colorée, anneau de commande lumineux. */
function gelule(g, x, z, col, ry){
  const c = new THREE.Group(); c.position.set(x, .85, z); c.rotation.y = ry; g.add(c);
  const blanc = M(0xf6f8f9, { roughness: .25, clearcoat: 1 }), coul = M(col, { roughness: .25 });
  add(c, cyl(.035, .035, .08), blanc, -.04, 0, 0).rotation.z = PI2; add(c, cyl(.035, .035, .08), coul, .04, 0, 0).rotation.z = PI2;
  add(c, sph(.035, 20, 14), blanc, -.08, 0, 0); add(c, sph(.035, 20, 14), coul, .08, 0, 0);
  add(c, new THREE.TorusGeometry(.036, .004, 8, 24), N(0x5fffd0, 2), 0, 0, 0).rotation.y = PI2;
  add(c, sph(.007, 8, 6), N(0xff5a5f, 2.5), 0, .034, 0);
}

export default {
  cle: 'nanorobots', place: [.2, 0, -1.7], vue: { cy: 1.05, h: 1.6, d: 3.0, a: .15 },
  construire(anims){
    const g = new THREE.Group();
    const blanc = BLANC(), alu = ALU(), noir = ANTHRACITE();

    // Piédestal + écran de suivi animé
    add(g, box(1.4, .8, .6), blanc, 0, .4, 0); add(g, box(1.44, .05, .64), noir, 0, .025, 0);
    add(g, box(1.2, .02, .01), N(0x5fffd0, 1.8), 0, .13, .305);
    let tue = 0;
    const ui = texVivante(256, 96, (c, w, h, t) => {
      remplir(c, w, h, '#04141c');
      txt(c, 'NANOROBOTS · Ø 3 µm', 10, 22, 'bold 15px sans-serif', '#5fffd0');
      txt(c, 'Cible : cellules tumorales', 10, 42, '12px sans-serif', '#cdeeff');
      tue = Math.floor((t * 2.5) % 200);
      txt(c, 'Cellules détruites : ' + tue, 10, 66, 'bold 13px sans-serif', '#ff9f9f');
      txt(c, 'Tissus sains épargnés : 100 %', 10, 86, '11px sans-serif', '#cdeeff');
    });
    anims.push(t => ui.maj(t));
    add(g, box(.66, .26, .02), noir, 0, .4, .305);
    ecran(g, plan(.6, .225), ui.map, 0, .4, .317);

    // Vaisseau sanguin en verre (sur deux berceaux)
    const yc = 1.0, L = 1.28;
    [-1, 1].forEach(s => { add(g, box(.1, .13, .3), blanc, s * .5, .865, 0); add(g, cyl(.19, .19, .06), alu, s * .66, yc, 0).rotation.z = PI2; });
    add(g, new THREE.CylinderGeometry(.17, .17, L, 36, 1, true), VERRE(0xffb0b8, .2), 0, yc, 0).rotation.z = PI2;

    // Globules rouges qui défilent
    const rouge = M(0xc4202e, { roughness: .5 });
    const globules = [];
    for (let i = 0; i < 10; i++) {
      const m = add(g, sph(1, 14, 10), rouge, 0, yc, 0); m.scale.set(.036, .013, .036);
      const a = i * 2.4, r = .03 + (i % 4) * .025;
      globules.push({ m, x0: i * L / 10, oy: Math.sin(a) * r, oz: Math.cos(a) * r, v: .1 + (i % 3) * .015, i });
    }
    // Nanorobots en route vers la cible (3 arrivants) + 4 qui l'entourent
    const arrivants = [0, 1, 2].map(i => { const r = robot(.026, alu); g.add(r); return { r, x0: i * .3, oy: (i - 1) * .06, oz: (i % 2 ? .05 : -.05) }; });
    const cible = groupe(g, .4, yc, 0);
    const virus = M(0x7a3aa8, { roughness: .5, emissive: 0x401070, emissiveIntensity: .7 });
    add(cible, sph(.07, 24, 16), virus);
    for (let i = 0; i < 16; i++) {                                      // pointes réparties sur la sphère
      const y = 1 - i / 7.5, rr = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.4;
      const d = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
      const p = add(cible, cyl(.002, .011, .034, 6), virus, d.x * .08, d.y * .08, d.z * .08);
      p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    }
    const orbiteurs = [0, 1, 2, 3].map(i => { const r = robot(.02, alu); g.add(r); return { r, a: i * Math.PI / 2 }; });
    const etincelles = [0, 1, 2, 3, 4].map(i => { const s = add(g, sph(.007, 8, 6), N(0xffd95f, 3)); return { s, a: i * 1.3 }; });
    anims.push(t => {
      globules.forEach(({ m, x0, oy, oz, v, i }) => {
        m.position.set(((x0 + t * v + L / 2) % L) - L / 2, yc + oy + .01 * Math.sin(t * 2 + i), oz); m.rotation.set(t * .8 + i, 0, t * .5 + i);
      });
      arrivants.forEach(({ r, x0, oy, oz }, k) => { r.position.set(((x0 + t * .1 + .6) % .9) - .62, yc + oy, oz); r.rotation.set(0, 0, t * 2 + k); });
      cible.scale.setScalar(.95 + .05 * Math.sin(t * 4)); cible.rotation.y = t * .3;
      orbiteurs.forEach(({ r, a }) => {
        const th = a + t * 1.4; r.position.set(.4 + Math.cos(th) * .12, yc + Math.sin(th * 1.3) * .03, Math.sin(th) * .12); r.rotation.set(0, -th, t * 3);
      });
      etincelles.forEach(({ s, a }) => {
        const th = a + t * 6; s.position.set(.4 + Math.cos(th) * .085, yc + Math.sin(th * 1.7) * .05, Math.sin(th) * .085); s.scale.setScalar(.4 + Math.abs(Math.sin(t * 9 + a)) * 1.2);
      });
    });

    // Gélules intelligentes sur un plateau transparent
    add(g, box(.8, .012, .16), VERRE(0xffffff, .35), -.2, .806, .2);
    gelule(g, -.5, .2, 0xff5a5f, .3); gelule(g, -.27, .2, 0x5fffd0, -.2); gelule(g, -.04, .2, 0x3fa8ff, .4);

    // Nanorobot agrandi, projeté en hologramme au-dessus du vaisseau
    add(g, cyl(.07, .07, .015), alu, 0, 1.2, 0);
    add(g, new THREE.CylinderGeometry(.2, .06, .3, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), 0, 1.36, 0);
    const grand = robot(.08, alu); grand.position.set(0, 1.58, 0); g.add(grand);
    anims.push(t => { grand.rotation.y = t * .8; grand.rotation.z = t * .5; grand.position.y = 1.58 + .02 * Math.sin(t * 1.6); });
    return g;
  },
};
