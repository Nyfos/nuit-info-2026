/* 3. Béton auto-cicatrisant : la pluie réveille les bactéries, le calcaire rebouche la fissure */
import * as THREE from 'three';
import { M, N, box, cyl, plan, add, tex, remplir, disque, txt, txtFit, ecran } from '../outils.js';
import { socle } from './socle.js';

export default {
  cle: 'beton', place: [.5, 0, -1.6], vue: { cy: 1.05, h: 1.7, d: 2.9, a: .2 },
  construire(anims){
    const g = new THREE.Group(), y0 = socle(g, 1.5, .5, .8, 'BÉTON AUTO-CICATRISANT', 'H. Jonkers  ·  bactéries');
    const BX = -.12, BH = .9, BW = 1.0, BD = .3;
    const grain = tex(256, 256, (c, w, h) => {
      remplir(c, w, h, '#8f8e88');
      for (let i = 0; i < 3500; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; c.fillStyle = `rgba(${i % 3 ? '0,0,0' : '255,255,255'},.07)`; c.fillRect((a - Math.floor(a)) * w, (b - Math.floor(b)) * h, 2, 2); }
    });
    add(g, box(BW, BH, BD), M(0xffffff, { map: grain, roughness: .95 }), BX, y0 + BH / 2, 0);
    [-.35, -.1, .15].forEach(x => add(g, cyl(.012, .012, .14), M(0x8a4b2a, { metalness: .6, roughness: .5 }), BX + x, y0 + BH + .07, 0));   // armatures

    // Fissure en zigzag : points du haut vers le bas
    const P = [], zf = BD / 2 + .004;
    for (let i = 0; i <= 12; i++) P.push(new THREE.Vector3(BX + .05 + (i % 2 ? .05 : -.04) + Math.sin(i * 1.7) * .02, y0 + BH - .02 - i * .068, zf));
    const sombre = [], clair = [], bact = [];
    for (let i = 0; i < 12; i++) {
      const a = P[i], b = P[i + 1], len = a.distanceTo(b), ang = Math.atan2(b.y - a.y, b.x - a.x), c = a.clone().add(b).multiplyScalar(.5);
      const s = add(g, box(len, .014, .01), M(0x0b0b0d, { roughness: 1 }), c.x, c.y, zf); s.rotation.z = ang; sombre.push(s);
      const h = add(g, box(len + .012, .034, .012), M(0xf1ece0, { roughness: .9 }), c.x, c.y, zf + .003); h.rotation.z = ang; h.visible = false; clair.push(h);
      bact.push(add(g, new THREE.SphereGeometry(.016, 10, 8), N(0x9dff5f, .1), c.x + (i % 2 ? .03 : -.03), c.y, zf + .012));
    }

    // Nuage + gouttes de pluie
    const nuage = new THREE.Group(); g.add(nuage); nuage.position.set(P[0].x, y0 + BH + .38, zf);
    [[-.12, 0, .09], [0, .03, .12], [.12, 0, .09]].forEach(([x, y, r]) => add(nuage, new THREE.SphereGeometry(r, 16, 12), M(0xdfe6ee, { roughness: 1 }), x, y, 0));
    const gouttes = [0, 1, 2].map(() => add(g, new THREE.SphereGeometry(.014, 8, 6), N(0x6ec3ff, 1.4), 0, 0, 0));

    // Écran « au microscope »
    const ec = tex(200, 256, (c, w, h) => {
      remplir(c, w, h, '#0e1418'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
      c.textAlign = 'center'; txtFit(c, 'AU MICROSCOPE', 100, 24, 15, 'bold Arial', '#fff', w - 20);
      for (let i = 0; i < 9; i++) disque(c, 40 + (i % 3) * 60, 52 + Math.floor(i / 3) * 14, 5, '#7b7b80');
      txtFit(c, '1 · spores dormantes', 100, 108, 12, 'Arial', '#bbb', w - 20);
      c.fillStyle = '#6ec3ff'; c.fillRect(96, 116, 8, 14);
      c.fillStyle = '#9dff5f'; for (let i = 0; i < 4; i++) { c.save(); c.translate(36 + i * 46, 150); c.rotate(i * .6); c.fillRect(-12, -4, 24, 8); c.restore(); }
      txtFit(c, '2 · l\'eau les réveille', 100, 178, 12, 'Arial', '#bbb', w - 20);
      c.fillStyle = '#f1ece0'; for (let i = 0; i < 12; i++) { c.save(); c.translate(24 + (i % 6) * 30, 202 + Math.floor(i / 6) * 16); c.rotate(i * .5); c.fillRect(-7, -5, 14, 10); c.restore(); }
      txtFit(c, '3 · elles fabriquent du calcaire', 100, 244, 11, 'Arial', '#bbb', w - 20);
    });
    add(g, box(.46, .58, .03), M(0x20242a, { metalness: .5, roughness: .4 }), .56, y0 + .5, .1);
    ecran(g, plan(.4, .512), ec, .56, y0 + .5, .1165);

    const T = 14;
    anims.push(t => {
      const c = t % T, eveil = Math.min(1, Math.max(0, (c - 2) / 2));
      const nb = Math.min(12, Math.max(0, Math.floor((c - 4) / .5) + (c >= 4 ? 1 : 0))), fin = c >= 10 ? 12 : nb;
      sombre.forEach((m, i) => { m.visible = i >= fin; }); clair.forEach((m, i) => { m.visible = i < fin; });
      bact.forEach((m, i) => { const ok = i < fin; m.material.emissiveIntensity = ok ? .2 : .1 + eveil * 2.2 * (.7 + .3 * Math.sin(t * 6 + i)); m.scale.setScalar(ok ? .5 : .6 + eveil * .6); });
      gouttes.forEach((d, i) => {
        const on = c > 2 && c < 10, q = ((t * .45 + i / 3) % 1);
        if (!on) { d.scale.setScalar(0); return; }
        d.scale.setScalar(1);
        if (q < .3) d.position.set(P[0].x, nuage.position.y - .08 - (q / .3) * (nuage.position.y - .08 - P[0].y), zf + .02);
        else { const u = (q - .3) / .7 * 11, k = Math.floor(u), p = P[k].clone().lerp(P[Math.min(12, k + 1)], u - k); d.position.set(p.x, p.y, zf + .02); }
      });
    });
    return g;
  },
};
