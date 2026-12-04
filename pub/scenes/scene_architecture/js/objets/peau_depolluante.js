/* 6. Peaux de bâtiments dépolluantes : le TiO₂ activé par la lumière décompose les polluants au contact du mur */
import * as THREE from 'three';
import { M, N, box, cyl, plan, add, tex, remplir, disque, txt, txtFit, ecran, PI2 } from '../outils.js';
import { socle } from './socle.js';

export default {
  cle: 'peau', place: [2.1, 0, .9], vue: { cy: 1.1, h: 2.0, d: 3.3, a: -.15 },
  construire(anims){
    const g = new THREE.Group(), y0 = socle(g, 1.5, .4, .8, 'PEAUX DÉPOLLUANTES', 'TiO₂ + lumière → air plus sain');
    const WX = -.1, WW = 1.1, WH = 1.7, WZ = -.1, ZF = WZ + .075 + .004, sy = y0 + WH / 2;

    // Façade : à gauche non traitée (suie), à droite enduit photocatalytique (propre)
    const facade = tex(512, 512, (c, w, h) => {
      remplir(c, w, h, '#a39f96'); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
      for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (let i = 0; i < 60; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, d = Math.sin(i * 78.233) * 12345.678, x = (a - Math.floor(a)) * w / 2, y = (d - Math.floor(d)) * h; const gr = c.createLinearGradient(x, y, x, y + 90); gr.addColorStop(0, 'rgba(20,20,20,.55)'); gr.addColorStop(1, 'rgba(20,20,20,0)'); c.fillStyle = gr; c.fillRect(x, y, 5 + i % 6, 90); }
      const gd = c.createLinearGradient(w / 2, 0, w, h); gd.addColorStop(0, '#f4f7f6'); gd.addColorStop(1, '#dff1ec'); c.fillStyle = gd; c.fillRect(w / 2, 0, w / 2, h);
      c.strokeStyle = 'rgba(80,140,130,.35)'; c.lineWidth = 2; for (let x = w / 2; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = '#14181c'; c.fillRect(0, 0, w, 40); c.textAlign = 'center'; c.textBaseline = 'middle'; txtFit(c, 'SANS TRAITEMENT', w * .25, 21, 20, 'bold Arial', '#fff', w * .5 - 16); txtFit(c, 'AVEC TiO₂', w * .75, 21, 20, 'bold Arial', '#5fd38d', w * .5 - 16);
      c.fillStyle = '#ff8a1f'; c.fillRect(w / 2 - 2, 0, 4, h);
    });
    add(g, box(WW, WH, .15), M(0xffffff, { map: facade, roughness: .85 }), WX, sy, WZ);

    // Soleil (UV) et rayons sur la partie traitée
    const sun = add(g, new THREE.SphereGeometry(.08, 20, 14), N(0xffd95f, 2.2), .15, y0 + 1.95, .55);
    const cible = [[.1, 1.3], [.25, .8], [.38, 1.1]].map(([x, y]) => new THREE.Vector3(x, y0 + y, ZF));
    cible.forEach(b => { const a = sun.position, d = b.clone().sub(a); add(g, cyl(.004, .004, d.length()), N(0xb06bff, 1), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });

    // Voiture
    const rouge = M(0xc8553d, { roughness: .4, metalness: .3 });
    add(g, box(.4, .07, .16), rouge, -.45, y0 + .08, .22); add(g, box(.2, .07, .15), rouge, -.42, y0 + .15, .22);
    [-.58, -.32].forEach(x => [.14, .3].forEach(z => add(g, cyl(.03, .03, .02), M(0x14141a), x, y0 + .035, z).rotation.x = PI2));
    add(g, cyl(.008, .008, .05), M(0x9a9ab8, { metalness: .9 }), -.67, y0 + .06, .22).rotation.z = PI2;

    // Polluants : sombres, puis décomposés (verts) du côté traité
    const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const NP = 14, part = [];
    for (let i = 0; i < NP; i++) {
      const cote = i % 2, tx = cote ? -.02 + rnd(i) * .42 : -.6 + rnd(i) * .4;
      part.push({ m: add(g, new THREE.SphereGeometry(.026, 10, 8), M(0x2a2a2e, { roughness: .9 }), 0, 0, 0), cote, tx, ty: y0 + .3 + rnd(i + 30) * 1.1 });
    }
    const sombre = new THREE.Color(0x2a2a2e), menthe = new THREE.Color(0x9ff5cf);
    anims.push(t => part.forEach((p, i) => {
      const q = (t * .16 + i / NP) % 1, a = Math.min(1, q / .8), e = a * a * (3 - 2 * a);
      p.m.position.set(-.67 + (p.tx + .67) * e, y0 + .06 + (p.ty - y0 - .06) * e + Math.sin(t * 2 + i) * .01, .22 + (ZF + .03 - .22) * e);
      if (q < .8) { p.m.material.color.copy(sombre); p.m.scale.setScalar(.7 + .6 * e); return; }
      const k = (q - .8) / .2;
      if (p.cote) { p.m.material.color.lerpColors(sombre, menthe, Math.min(1, k * 2)); p.m.scale.setScalar(1.3 * (1 - k)); }
      else p.m.scale.setScalar(1.3 * (1 - k * .3));
    }));

    // Schéma explicatif
    const schema = tex(160, 256, (c, w, h) => {
      remplir(c, w, h, '#0e1418'); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.textAlign = 'center';
      txt(c, 'PHOTOCATALYSE', 80, 22, 'bold 14px Arial', '#fff');
      disque(c, 80, 56, 12, '#ffd95f'); c.strokeStyle = '#b06bff'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, 72); c.lineTo(80, 108); c.stroke(); txt(c, 'UV', 104, 94, '12px Arial', '#b06bff');
      c.fillStyle = '#e8f3ef'; c.fillRect(20, 112, 120, 16); txt(c, 'TiO₂', 80, 124, 'bold 12px Arial', '#14181c');
      c.fillStyle = '#8d8a84'; c.fillRect(20, 128, 120, 22);
      disque(c, 44, 176, 9, '#2a2a2e'); txt(c, 'NOₓ', 44, 198, '12px Arial', '#bbb'); txt(c, '→', 80, 180, '18px Arial', '#fff'); disque(c, 116, 176, 9, '#9ff5cf'); txt(c, 'nitrates', 116, 198, '12px Arial', '#bbb');
      txtFit(c, 'lavés par la pluie', 80, 232, 12, 'Arial', '#5fd38d', w - 16);
    });
    add(g, box(.34, .54, .03), M(0x20242a, { metalness: .5, roughness: .4 }), .6, y0 + .6, .05);
    ecran(g, plan(.3, .48), schema, .6, y0 + .6, .0665);
    return g;
  },
};
