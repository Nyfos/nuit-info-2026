/* 5. Quartiers éponges et cités flottantes : la chaussée perméable stocke la pluie, les maisons amphibies suivent le niveau de l'eau */
import * as THREE from 'three';
import { M, box, cyl, plan, add, groupe, tex, remplir, txtFit, ecran } from '../outils.js';

export default {
  cle: 'eponge', place: [-1.9, 0, .9], vue: { cy: 1.15, h: 1.9, d: 3.4, a: .12 },
  construire(anims){
    const g = new THREE.Group(), b = .77, bois = M(0x7a5a3a, { roughness: .6 }), sombre = M(0x23262b, { roughness: .8 });
    const verre = () => new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: .14, roughness: .05, side: THREE.DoubleSide, depthWrite: false });
    const eau = () => new THREE.MeshStandardMaterial({ color: 0x2f8fd8, transparent: true, opacity: .7, roughness: .15, metalness: .1 });

    // Table d'exposition + plaque
    add(g, box(2.0, .05, 1.1), bois, 0, .72, 0);
    [[-.95, -.5], [.95, -.5], [-.95, .5], [.95, .5]].forEach(([x, z]) => add(g, box(.05, .72, .05), sombre, x, .36, z));
    add(g, box(1.9, .2, .03), sombre, 0, .6, .53);
    const plaque = tex(512, 96, (c, w, h) => { remplir(c, w, h, '#14181c'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.textAlign = 'center'; c.textBaseline = 'middle'; txtFit(c, 'QUARTIERS ÉPONGES  ·  CITÉS FLOTTANTES', 256, 36, 30, 'bold Arial', '#fff', w - 40); txtFit(c, 'Pays-Bas  ·  Corée du Sud (projets pilotes)', 256, 70, 22, 'Arial', '#5fd38d', w - 40); });
    ecran(g, plan(1.7, .32), plaque, 0, .6, .549);

    /* ----- Moitié gauche : chaussée perméable + réservoir ----- */
    const sol = groupe(g, -.45, b, 0);
    add(sol, box(.9, .02, .8), sombre, 0, .01, 0); add(sol, box(.9, .24, .02), sombre, 0, .14, -.39); add(sol, box(.02, .24, .8), sombre, -.44, .14, 0);
    const reservoir = add(sol, box(.86, .24, .76), eau(), 0, .14, 0);
    add(sol, plan(.9, .24), verre(), 0, .14, .401);
    const gravier = tex(256, 64, (c, w, h) => { remplir(c, w, h, '#8d8a84'); for (let i = 0; i < 700; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, d = Math.sin(i * 78.233) * 12345.678; c.fillStyle = ['#b5b0a6', '#6e6b66', '#a39b8a'][i % 3]; c.beginPath(); c.arc((a - Math.floor(a)) * w, (d - Math.floor(d)) * h, 2 + i % 3, 0, 7); c.fill(); } });
    add(sol, box(.9, .1, .8), M(0xffffff, { map: gravier, roughness: 1 }), 0, .31, 0);
    const pave = tex(256, 256, (c, w, h) => { remplir(c, w, h, '#4b4e53'); c.fillStyle = '#6a6e74'; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) c.fillRect(x + 2, y + 2, 28, 28); c.fillStyle = '#1e90ff55'; for (let i = 0; i < 30; i++) c.fillRect((i * 53) % w, (i * 97) % h, 4, 4); });
    add(sol, box(.9, .06, .8), M(0xffffff, { map: pave, roughness: .9 }), 0, .39, 0);
    // Immeubles et arbre sur la chaussée
    [[-.3, -.25, .12, .32, 0xe9e4d8], [-.1, -.28, .14, .24, 0xc9c2b4], [.12, -.25, .12, .3, 0xe9e4d8]].forEach(([x, z, w, hh, c]) => { add(sol, box(w, hh, .14), M(c, { roughness: .8 }), x, .42 + hh / 2, z); add(sol, box(w * .9, .02, .12), M(0x3fa56b), x, .42 + hh + .01, z); });
    add(sol, cyl(.008, .01, .1), bois, .3, .47, .1); add(sol, new THREE.SphereGeometry(.07, 12, 10), M(0x2f8f4e, { roughness: .8 }), .3, .58, .1);
    // Nuage + pluie
    const nuage = groupe(sol, 0, .98, 0);
    [[-.2, 0, .12], [0, .04, .16], [.2, 0, .12]].forEach(([x, y, r]) => add(nuage, new THREE.SphereGeometry(r, 16, 12), M(0xb8c2cf, { roughness: 1 }), x, y, 0));
    const pluie = []; for (let i = 0; i < 16; i++) pluie.push(add(sol, box(.006, .04, .006), M(0x6ec3ff, { emissive: 0x6ec3ff, emissiveIntensity: 1 }), 0, 0, 0));

    /* ----- Moitié droite : bassin et maisons amphibies ----- */
    const bas = groupe(g, .45, b, 0);
    add(bas, box(.9, .02, .8), sombre, 0, .01, 0);
    add(bas, plan(.9, .4), verre(), 0, .22, .4); add(bas, plan(.9, .4), verre(), 0, .22, -.4); add(bas, plan(.8, .4), verre(), .45, .22, 0).rotation.y = Math.PI / 2;
    const bassinEau = add(bas, box(.88, 1, .78), eau(), 0, .1, 0);
    const maisons = [[-.25, -.1, 0xe07a5f], [.05, .12, 0x81b29a], [.3, -.12, 0xf2cc8f]].map(([x, z, c], i) => {
      const m = groupe(bas, x, .2, z);
      add(m, box(.2, .035, .16), M(0xf2f2f2, { roughness: .6 }), 0, 0, 0);                                    // flotteur
      add(m, box(.16, .11, .12), M(c, { roughness: .7 }), 0, .075, 0);
      const toit = add(m, new THREE.ConeGeometry(.12, .07, 4), M(0x3d405b, { roughness: .7 }), 0, .165, 0); toit.rotation.y = Math.PI / 4;
      add(bas, cyl(.008, .008, .46), M(0xff8a1f, { roughness: .5 }), x + .12, .24, z + .1);                // mât d'amarrage
      return m;
    });
    const sg = (txtL) => tex(256, 48, (c, w, h) => { remplir(c, w, h, '#14181c'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.textAlign = 'center'; c.textBaseline = 'middle'; txtFit(c, txtL, 128, 25, 19, 'bold Arial', '#fff', w - 24); });
    [[-.45, 'CHAUSSÉE PERMÉABLE'], [.45, 'QUARTIER AMPHIBIE']].forEach(([x, s]) => ecran(g, plan(.5, .094), sg(s), x, b + .06, .47).rotation.x = -.5);

    anims.push(t => {
      const L = .5 + .5 * Math.sin(t * .55 - 1.2);
      const rh = .24 * (.12 + .86 * L); reservoir.scale.y = rh / .24; reservoir.position.y = .02 + rh / 2;
      const bh = .1 + .22 * L; bassinEau.scale.y = bh; bassinEau.position.y = .02 + bh / 2;
      maisons.forEach((m, i) => { m.position.y = .02 + bh + .006 + Math.sin(t * 1.7 + i * 2) * .004; m.rotation.z = Math.sin(t * 1.1 + i) * .02; });
      pluie.forEach((d, i) => {
        const on = i / pluie.length < .25 + .75 * L, q = (t * .9 + i * .37) % 1;
        d.scale.setScalar(on ? 1 : 0); d.position.set(-.35 + ((i * .37) % 1) * .7, .95 - q * (.95 - .45), -.3 + ((i * .61) % 1) * .6);
      });
    });
    return g;
  },
};
