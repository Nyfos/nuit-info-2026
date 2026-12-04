/* 6. Machine à faire repousser les membres : un avant-bras se reconstruit dans une cuve (os, puis muscles, puis peau, puis main). */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, VERRE, HOLO, box, cyl, sph, plan, add, groupe, ecran, texVivante, remplir, txt, anneau, PI2 } from '../outils.js';

const clamp = v => Math.max(0, Math.min(1, v));
/* État de la régénération à l'instant t (boucle de 14 s : 11 s de croissance, 3 s de pause) */
function etat(t){ const p = clamp((t % 14) / 11); return { p, os: clamp(p * 1.3), mu: clamp((p - .1) / .9), ne: clamp((p - .05) / .95), pe: clamp((p - .2) / .8) }; }

export default {
  cle: 'repousse', place: [3.95, 0, .7], vue: { cy: 1.15, h: 2.1, d: 3.6, a: -.35 },
  construire(anims){
    const g = new THREE.Group();
    const blanc = BLANC(), alu = ALU(), noir = ANTHRACITE();

    // Socle, couvercle, montants et cuve de verre remplie de liquide nutritif
    add(g, cyl(.5, .54, .3), blanc, 0, .15, 0); anneau(g, .5, .305, 0x3fc8ff, 2, .01);
    add(g, cyl(.5, .46, .22), blanc, 0, 1.91, 0); anneau(g, .47, 1.795, 0x3fc8ff, 2, .01);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5; add(g, cyl(.012, .012, 1.5), alu, Math.cos(a) * .38, 1.05, Math.sin(a) * .38); }
    add(g, new THREE.CylinderGeometry(.33, .33, 1.5, 40, 1, true), VERRE(0xbff8ff, .14), 0, 1.05, 0);
    add(g, cyl(.32, .32, 1.4), VERRE(0x7fffe0, .14), 0, 1.0, 0);

    // Membre : manchon d'attache, bras restant, coude
    const peau = M(0xf0b89a, { roughness: .6 }), os = M(0xf2ead0, { roughness: .5 }), muscle = M(0xb3262f, { roughness: .5 });
    add(g, cyl(.085, .085, .07), alu, 0, .45, 0); anneau(g, .086, .45, 0x5fffd0, 2, .006);
    add(g, cyl(.055, .05, .5), peau, 0, .7, 0);
    add(g, cyl(.016, .016, .5), os, 0, .7, 0);
    add(g, sph(.055, 18, 12), peau, 0, .95, 0);

    // Avant-bras qui repousse : chaque couche pousse dans son groupe (pivot à la base) ; os en avance, peau en retard
    const couche = (geo, mat) => { const p = groupe(g, 0, .95, 0); add(p, geo, mat, 0, .225, 0); return p; };
    const gOs = couche(cyl(.014, .014, .45), os);
    const gMu = couche(cyl(.042, .03, .45), muscle);
    const gPe = couche(cyl(.05, .035, .45), peau);
    // Main : réelle une fois la croissance terminée, fantôme holographique avant
    const main = groupe(g, 0, 1.4, 0);
    add(main, box(.08, .09, .03), peau, 0, .045, 0);
    [-.03, -.015, 0, .015, .03].forEach((x, i) => add(main, cyl(.009, .008, .07 - Math.abs(x) * .6), peau, x, .115 - Math.abs(x) * .4, 0));
    add(main, cyl(.01, .009, .05), peau, -.052, .04, 0).rotation.z = .8;
    const fantome = groupe(g, 0, 0, 0);
    add(fantome, new THREE.CylinderGeometry(.05, .035, .45, 10, 5, true), HOLO(0x5fffd0, .55), 0, 1.175, 0);
    const mainF = groupe(fantome, 0, 1.4, 0);
    add(mainF, new THREE.BoxGeometry(.08, .09, .03, 2, 2, 1), HOLO(0x5fffd0, .55), 0, .045, 0);
    [-.03, -.015, 0, .015, .03].forEach(x => add(mainF, new THREE.CylinderGeometry(.009, .008, .07 - Math.abs(x) * .6, 6, 2, true), HOLO(0x5fffd0, .55), x, .115 - Math.abs(x) * .4, 0));
    // Anneaux de croissance
    const front = add(g, new THREE.TorusGeometry(.065, .006, 8, 32), N(0x5fffd0, 3), 0, .95, 0); front.rotation.x = PI2;
    const front2 = add(g, new THREE.TorusGeometry(.075, .004, 8, 32), N(0xff5a5f, 2.5), 0, .95, 0); front2.rotation.x = PI2;

    // Bulles qui montent
    const bulles = [];
    for (let i = 0; i < 16; i++) bulles.push({ m: add(g, sph(.008 + (i % 3) * .004, 8, 6), VERRE(0xffffff, .55)), a: i * 2.4, r: .12 + (i % 4) * .05, v: .08 + (i % 5) * .02, o: i / 16 });

    // Tour de commande + tuyaux
    add(g, box(.45, 1.2, .45), blanc, -.85, .6, 0); add(g, box(.5, .06, .5), noir, -.85, 1.23, 0);
    [[.55, 0xff5a5f], [.75, 0x3fc8ff]].forEach(([y, c]) => {
      add(g, cyl(.026, .026, .3), VERRE(0xe8fbff, .3), -.48, y, 0).rotation.z = PI2;
      add(g, cyl(.012, .012, .3), N(c, 1.3), -.48, y, 0).rotation.z = PI2;
    });
    const ui = texVivante(216, 300, (c, w, h, t) => {
      const e = etat(t);
      remplir(c, w, h, '#04141c');
      txt(c, 'RÉGÉNÉRATION', 12, 26, 'bold 18px sans-serif', '#5fffd0');
      txt(c, 'Avant-bras gauche', 12, 48, '13px sans-serif', '#cdeeff');
      [['Os', e.os, '#f2ead0'], ['Muscles', e.mu, '#ff5a5f'], ['Nerfs', e.ne, '#ffd95f'], ['Peau', e.pe, '#f0b89a']].forEach(([nom, v, col], i) => {
        const y = 80 + i * 46;
        txt(c, nom, 12, y, '13px sans-serif', '#cdeeff'); txt(c, Math.round(v * 100) + ' %', w - 52, y, 'bold 13px sans-serif', col);
        c.fillStyle = '#103540'; c.fillRect(12, y + 8, w - 24, 10); c.fillStyle = col; c.fillRect(12, y + 8, (w - 24) * v, 10);
      });
      txt(c, e.p >= 1 ? 'MEMBRE COMPLET ✔' : 'Croissance en cours…', 12, 280, 'bold 13px sans-serif', e.p >= 1 ? '#5fffd0' : '#ff9f9f');
    });
    add(g, box(.4, .54, .02), noir, -.85, .8, .226);
    ecran(g, plan(.36, .5), ui.map, -.85, .8, .238);

    anims.push(t => {
      ui.maj(t);
      const e = etat(t), y0 = .95;
      gOs.scale.y = Math.max(.001, e.os); gMu.scale.y = Math.max(.001, e.mu); gPe.scale.y = Math.max(.001, e.pe);
      main.visible = e.p >= .98; fantome.visible = e.p < .98;
      front.position.y = y0 + .45 * e.os; front2.position.y = y0 + .45 * e.pe; front.visible = front2.visible = e.p < .98;
      bulles.forEach(({ m, a, r, v, o }) => { const u = (t * v + o) % 1; m.position.set(Math.cos(a + t * .4) * r, .35 + u * 1.4, Math.sin(a + t * .4) * r); });
    });
    return g;
  },
};
