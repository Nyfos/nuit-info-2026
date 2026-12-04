/* 7. Révolution musculaire : un bras anatomique en muscle régénéré soulève une charge, à côté d'un faisceau de fibres artificielles qui se contracte. */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, box, cyl, sph, plan, add, groupe, ecran, tex, remplir, txt, lathe, socle, PI2 } from '../outils.js';

export default {
  cle: 'muscles', place: [-4.05, 0, .7], vue: { cy: 1.15, h: 2.0, d: 3.2, a: .35 },
  construire(anims){
    const g = new THREE.Group();
    const alu = ALU(), noir = ANTHRACITE();

    // Piédestal + montant qui porte l'épaule
    socle(g, .38, .55, 0xff5a5f);
    add(g, cyl(.02, .02, 1.3), alu, 0, 1.2, -.14);
    add(g, box(.05, .04, .16), alu, 0, 1.82, -.07);

    // Matières : fibres musculaires striées, os, peau
    const fibres = tex(128, 64, (c, w, h) => {
      remplir(c, w, h, '#a82430');
      for (let x = 0; x < w; x += 3) { c.strokeStyle = x % 6 ? 'rgba(60,0,10,.4)' : 'rgba(255,150,150,.28)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    }, [4, 1]);
    const chair = (col = 0xffffff) => new THREE.MeshPhysicalMaterial({ color: col, map: fibres, roughness: .4, clearcoat: .6, clearcoatRoughness: .3 });
    const os = M(0xf2ead0, { roughness: .5 }), peau = M(0xf0b89a, { roughness: .6 });

    // Bras : épaule (deltoïde), humérus, biceps devant, triceps derrière
    const bras = groupe(g, 0, 1.78, 0);
    add(bras, sph(.075, 24, 16), chair(), 0, 0, 0).scale.set(1, 1.1, 1);
    add(bras, cyl(.024, .02, .56), os, 0, -.28, 0);
    const biceps = groupe(bras, 0, -.3, .04);
    add(biceps, lathe([[.001, -.23], [.02, -.21], [.035, -.15], [.05, -.05], [.056, .02], [.05, .1], [.034, .16], [.016, .2], [.001, .23]], 28), chair());
    const triceps = groupe(bras, 0, -.28, -.045);
    add(triceps, lathe([[.001, -.24], [.025, -.2], [.045, -.12], [.052, -.02], [.048, .08], [.03, .16], [.012, .22], [.001, .24]], 28), chair(0xd9a0a0));
    add(bras, sph(.05, 18, 12), os, 0, -.57, 0);                                   // coude

    // Avant-bras articulé au coude + haltère
    const av = groupe(bras, 0, -.57, 0);
    add(av, lathe([[.001, -.02], [.04, -.04], [.05, -.1], [.045, -.25], [.03, -.38], [.018, -.46], [.001, -.47]], 28), chair());
    [-.012, .012].forEach(x => add(av, cyl(.01, .01, .47), os, x, -.235, 0));
    add(av, sph(.04, 16, 12), peau, 0, -.52, 0).scale.set(1, 1.1, .7);
    const haltere = groupe(av, 0, -.55, 0);
    add(haltere, cyl(.008, .008, .22), alu, 0, 0, 0).rotation.z = PI2;
    [-1, 1].forEach(s => { add(haltere, cyl(.045, .045, .025), noir, s * .09, 0, 0).rotation.z = PI2; add(haltere, new THREE.TorusGeometry(.046, .004, 8, 24), N(0xff5a5f, 2), s * .104, 0, 0).rotation.y = PI2; });
    av.rotation.x = -.9;

    // Faisceau de fibres artificielles qui se contracte en même temps
    const fb = groupe(g, .27, .55, .1);
    add(fb, cyl(.055, .055, .03), alu, 0, .015, 0);
    const faisceau = groupe(fb, 0, .03, 0);
    const fib = M(0xff6a5a, { roughness: .4, emissive: 0xff3a3a, emissiveIntensity: .6 });
    for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, r = i ? .028 : 0; add(faisceau, cyl(.008, .008, .5), fib, Math.cos(a) * r, .25, Math.sin(a) * r); }
    const plateau = add(fb, cyl(.055, .055, .02), alu, 0, .55, 0);
    [-1, 1].forEach(s => add(faisceau, new THREE.TorusGeometry(.036, .004, 8, 20), N(0x5fffd0, 2), 0, .25 + s * .1, 0).rotation.x = PI2);

    // Plaque d'information sur le piédestal
    const info = tex(256, 100, (c, w, h) => {
      remplir(c, w, h, '#04141c'); txt(c, 'FIBRES ARTIFICIELLES', 10, 26, 'bold 16px sans-serif', '#5fffd0');
      txt(c, 'Force × 3', 10, 60, 'bold 26px sans-serif', '#ff9f9f'); txt(c, 'Atrophie : −90 %', 10, 86, '14px sans-serif', '#cdeeff');
    });
    ecran(g, plan(.26, .1), info, 0, .3, .402);

    anims.push(t => {
      const f = .2 + 1.4 * (.5 + .5 * Math.sin(t * 1.4)), k = (f - .2) / 1.4;     // angle de flexion et intensité de la contraction
      av.rotation.x = -f;
      biceps.scale.set(1 + .3 * k, 1 - .12 * k, 1 + .3 * k); triceps.scale.set(1 - .1 * k, 1 + .05 * k, 1 - .1 * k);
      const s = 1 - .3 * k; faisceau.scale.set(1 + .25 * k, s, 1 + .25 * k); plateau.position.y = .03 + .5 * s + .01;
    });
    return g;
  },
};
