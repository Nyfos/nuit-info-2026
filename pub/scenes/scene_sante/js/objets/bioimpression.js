/* 1. Bio-impression 3D d'organes : une imprimante dépose des couches de cellules pour fabriquer un cœur ; un rein mûrit dans son bioréacteur. */
import * as THREE from 'three';
import { M, N, ALU, BLANC, ANTHRACITE, VERRE, HOLO, box, cyl, sph, plan, add, groupe, ecran, tex, texVivante, remplir, txt, anneau, PI2 } from '../outils.js';

export default {
  cle: 'bioimpression', place: [-3.3, 0, -1.7], vue: { cy: .85, h: 1.7, d: 3.4, a: .2 },
  construire(anims){
    const g = new THREE.Group();
    const blanc = BLANC(), alu = ALU(), noir = ANTHRACITE();

    // Caisson de l'imprimante + écran de contrôle animé
    add(g, box(1.3, .7, .8), blanc, 0, .35, 0);
    add(g, box(1.34, .05, .84), noir, 0, .025, 0);
    add(g, box(1.0, .02, .01), N(0x5fffd0, 1.8), 0, .13, .405);
    const ui = texVivante(256, 128, (c, w, h, t) => {
      remplir(c, w, h, '#04141c');
      txt(c, 'BIO-IMPRESSION', 10, 22, 'bold 15px sans-serif', '#5fffd0');
      txt(c, 'Organe : CŒUR · cellules du patient', 10, 42, '11px sans-serif', '#cdeeff');
      const p = (t * .05) % 1;
      c.fillStyle = '#103540'; c.fillRect(10, 58, 236, 14); c.fillStyle = '#5fffd0'; c.fillRect(10, 58, 236 * p, 14);
      txt(c, Math.round(p * 100) + ' %   couche ' + (Math.floor(p * 480) + 1) + ' / 480', 10, 96, '13px sans-serif', '#ff9f9f');
      txt(c, 'Viabilité cellulaire : 98 %', 10, 116, '11px sans-serif', '#cdeeff');
    });
    anims.push(t => ui.maj(t));
    add(g, box(.56, .3, .02), noir, 0, .38, .405);
    ecran(g, plan(.5, .25), ui.map, 0, .38, .417);

    // Chambre d'impression vitrée
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(g, cyl(.015, .015, .85), alu, sx * .62, 1.125, sz * .37));
    add(g, box(1.24, .82, .74), VERRE(0xcfeeff, .13), 0, 1.12, 0);
    add(g, box(1.34, .08, .84), blanc, 0, 1.59, 0);
    add(g, box(1.1, .01, .5), N(0xe8fbff, 3), 0, 1.545, 0);

    // Plateau + cœur imprimé (strié par les couches), anneau de contrôle holographique
    add(g, cyl(.3, .3, .03), alu, 0, .715, 0);
    anneau(g, .3, .732, 0x5fffd0, 2, .008);
    const couches = tex(8, 64, (c, w, h) => { remplir(c, w, h, '#808080'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, 3); }, [1, 30]);
    const chair = new THREE.MeshPhysicalMaterial({ color: 0xc72a40, roughness: .38, clearcoat: .8, clearcoatRoughness: .3, bumpMap: couches, bumpScale: 1.2, envMapIntensity: .9 });
    const coeur = groupe(g, 0, .87, 0);
    add(coeur, sph(1, 36, 24), chair, .02, 0, 0).scale.set(.1, .14, .095);
    add(coeur, sph(1, 32, 20), chair, -.065, -.015, .03).scale.set(.08, .11, .085);
    add(coeur, sph(1, 24, 16), chair, -.07, .1, 0).scale.set(.055, .06, .055);
    add(coeur, sph(1, 24, 16), chair, .075, .095, -.01).scale.set(.055, .06, .055);
    add(coeur, new THREE.TorusGeometry(.045, .017, 10, 20, Math.PI * 1.1), chair, .015, .165, -.005);
    add(coeur, cyl(.016, .016, .09), M(0x3a6fd0, { roughness: .4 }), -.04, .18, .01);
    add(coeur, cyl(.015, .015, .08), M(0x3a6fd0, { roughness: .4 }), -.07, .17, .04).rotation.z = .4;
    const cage = add(g, new THREE.IcosahedronGeometry(.21, 1), HOLO(0x5fffd0, .22), 0, .87, 0);

    // Portique : un pont glisse d'avant en arrière, la tête d'impression d'un côté à l'autre
    [-1, 1].forEach(sx => add(g, cyl(.01, .01, .72), alu, sx * .6, 1.25, 0).rotation.x = PI2);
    const pont = groupe(g, 0, 1.25, 0);
    add(pont, cyl(.012, .012, 1.2), alu, 0, 0, 0).rotation.z = PI2;
    [-1, 1].forEach(sx => add(pont, box(.05, .05, .05), noir, sx * .6, 0, 0));
    const tete = groupe(pont, 0, 0, 0);
    add(tete, box(.07, .06, .07), noir, 0, 0, 0);
    add(tete, cyl(.02, .02, .09), VERRE(0xff9aa5, .55), 0, -.07, 0);
    add(tete, cyl(.012, .002, .1), alu, 0, -.15, 0);
    add(tete, sph(.007, 12, 8), N(0xff5a5f, 3), 0, -.205, 0);
    anims.push(t => {
      pont.position.z = Math.sin(t * .9) * .2; tete.position.x = Math.sin(t * 1.7) * .22;
      coeur.scale.setScalar(1 + .035 * Math.pow(Math.max(0, Math.sin(t * 5)), 6));
      cage.rotation.y = t * .4; cage.rotation.x = t * .2;
    });

    // Cartouches de bio-encre
    add(g, box(.34, .03, .12), noir, -.42, .735, -.22);
    [0xff5a5f, 0x3fa8ff, 0xffd95f].forEach((c, i) => {
      add(g, cyl(.025, .025, .15), VERRE(c, .55), -.52 + i * .1, .825, -.22);
      add(g, cyl(.027, .027, .02), alu, -.52 + i * .1, .91, -.22);
    });

    // Bioréacteur : un rein en cours de maturation
    add(g, box(.3, .55, .3), blanc, .95, .275, 0);
    anneau(g, .15, .552, 0x5fffd0, 2, .007);
    add(g, cyl(.12, .12, .03), alu, .95, .565, 0);
    add(g, cyl(.11, .11, .42), VERRE(0xcfeeff, .16), .95, .79, 0);
    add(g, cyl(.1, .1, .34), VERRE(0x7fffd0, .22), .95, .76, 0);
    add(g, cyl(.115, .115, .04), alu, .95, 1.02, 0);
    const rein = groupe(g, .95, .8, 0);
    add(rein, sph(1, 28, 20), M(0xa5303d, { roughness: .4, clearcoat: 1 }), 0, 0, 0).scale.set(.05, .085, .045);
    add(rein, cyl(.008, .008, .06), M(0xe8c06a, { roughness: .5 }), -.045, 0, 0).rotation.z = PI2;
    anims.push(t => { rein.position.y = .8 + .02 * Math.sin(t * 1.4); rein.rotation.y = t * .5; });
    const etiq = tex(128, 48, (c, w, h) => { remplir(c, w, h, '#04141c'); txt(c, 'REIN', 8, 20, 'bold 16px sans-serif', '#5fffd0'); txt(c, 'maturation · J12', 8, 38, '11px sans-serif', '#cdeeff'); });
    ecran(g, plan(.2, .075), etiq, .95, .38, .153);
    return g;
  },
};
