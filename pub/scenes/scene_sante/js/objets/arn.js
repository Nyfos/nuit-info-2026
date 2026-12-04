/* 4. Vaccins à ARN messager : une nanoparticule lipidique transporte le brin d'ARNm ; flacons et seringue sur la table. */
import * as THREE from 'three';
import { M, N, ALU, ANTHRACITE, VERRE, box, cyl, sph, plan, add, groupe, ecran, tex, remplir, disque, txt, socle, anneau, PI2 } from '../outils.js';

export default {
  cle: 'arn', place: [1.5, 0, .9], vue: { cy: 1.1, h: 1.2, d: 2.5, a: .2 },
  construire(anims){
    const g = new THREE.Group();
    const alu = ALU(), noir = ANTHRACITE();

    // Table ronde + émetteur holographique
    socle(g, .55, .8, 0x3fc8ff);
    add(g, cyl(.08, .1, .03), alu, 0, .815, 0); anneau(g, .12, .832, 0x3fc8ff, 2, .006);

    // Nanoparticule lipidique géante : coque transparente, lipides, brin d'ARNm enroulé à l'intérieur
    const np = groupe(g, 0, 1.3, 0);
    add(np, sph(.22, 40, 28), VERRE(0xdff6ff, .15));
    const lipide = M(0xfff0d0, { roughness: .4 }), lipideC = M(0xff9a7a, { roughness: .4 });
    for (let i = 0; i < 80; i++) {                                         // lipides répartis sur la coque (spirale de Fibonacci)
      const y = 1 - (i + .5) / 40, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996;
      add(np, sph(.013, 10, 8), i % 5 ? lipide : lipideC, Math.cos(th) * r * .222, y * .222, Math.sin(th) * r * .222);
    }
    const pts = [];
    for (let i = 0; i <= 160; i++) {                                       // brin enroulé de pôle à pôle
      const u = i / 160, ph = u * Math.PI * 16, th = u * Math.PI, r = .14 * (1 + .12 * Math.sin(u * 70));
      pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)));
    }
    const brin = add(np, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .0075, 8, false), N(0xff5a5f, 1.4));
    add(np, sph(.03, 14, 10), N(0xffd95f, 1.8));                           // coiffe de l'ARNm
    anims.push(t => { np.rotation.y = t * .35; np.rotation.x = Math.sin(t * .5) * .15; brin.rotation.y = -t * .9; np.position.y = 1.3 + .015 * Math.sin(t * 1.3); });

    // Écran explicatif : ARNm → protéine → anticorps
    add(g, box(.56, .24, .015), noir, 0, .93, -.39);
    const schema = tex(256, 100, (c, w, h) => {
      remplir(c, w, h, '#04141c'); c.lineWidth = 3; c.textAlign = 'center';
      ['#ff5a5f', '#ffd95f', '#5fffd0'].forEach((col, i) => { const x = 44 + i * 84; disque(c, x, 40, 22, col); txt(c, ['ARNm', 'protéine', 'défenses'][i], x, 86, 'bold 12px sans-serif', '#cdeeff'); if (i < 2) { c.strokeStyle = '#cdeeff'; c.beginPath(); c.moveTo(x + 26, 40); c.lineTo(x + 58, 40); c.lineTo(x + 52, 34); c.moveTo(x + 58, 40); c.lineTo(x + 52, 46); c.stroke(); } });
    });
    ecran(g, plan(.52, .2), schema, 0, .93, -.38);

    // Porte-flacons
    add(g, box(.34, .03, .09), noir, -.12, .815, .34);
    for (let i = 0; i < 4; i++) {
      const x = -.12 + (i - 1.5) * .075;
      add(g, cyl(.022, .022, .08), VERRE(0xdff8ff, .35), x, .87, .34);
      add(g, cyl(.017, .017, .05), VERRE(0xfff3d0, .75), x, .855, .34);
      add(g, cyl(.024, .024, .018), M(i % 2 ? 0x5fe8d0 : 0xff6a6f, { roughness: .35 }), x, .92, .34);
    }

    // Seringue posée sur la table
    const s = groupe(g, .22, .836, .33); s.rotation.y = -.6;
    add(s, cyl(.016, .016, .12), VERRE(0xdff8ff, .4), 0, 0, 0).rotation.z = PI2;
    add(s, cyl(.012, .012, .08), VERRE(0xff9aa5, .8), -.01, 0, 0).rotation.z = PI2;
    add(s, cyl(.004, .004, .06), alu, .09, 0, 0).rotation.z = PI2;
    add(s, cyl(.014, .014, .005), alu, .12, 0, 0).rotation.z = PI2;
    add(s, box(.005, .045, .012), alu, .058, 0, 0);
    add(s, cyl(.0045, .008, .016), alu, -.068, 0, 0).rotation.z = PI2;
    add(s, cyl(.0018, .0018, .05), alu, -.1, 0, 0).rotation.z = PI2;
    return g;
  },
};
