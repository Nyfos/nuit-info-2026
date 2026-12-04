/* 11. Robe imprimée en 3D (perforée, avec les stries des couches d'impression) */
import * as THREE from 'three';
import { M, DS, cyl, add, tex, remplir, lathe, anneau } from '../outils.js';
import { forme } from './mannequin.js';

export default {
  cle: 'robe_3d', place: [-1.1, 0, -1.6], vue: { cy: .95, h: 1.9, d: 3.1, a: -.2 },
  construire(){
    const g = new THREE.Group(); forme(g, .3);
    add(g, cyl(.5, .5, .02), M(0x2a2a30, { metalness: .5, roughness: .4 }), 0, .01, 0);                               // plateau d'impression
    anneau(g, .5, .02, 0x5fffd0, 1.6, .008, 8);
    const trous = tex(128, 128, (c, w, h) => {
      remplir(c, w, h, '#fff'); c.fillStyle = '#000';
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) [0, -w].forEach(dx => { c.beginPath(); c.arc(i * 32 + (j % 2 ? 16 : 0) + 8 + dx, j * 32 + 16, 10, 0, 7); c.fill(); });
    }, [6, 3]);
    const couches = tex(8, 64, (c, w, h) => { remplir(c, w, h, '#808080'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, 3); }, [1, 50]);
    add(g, lathe([[.34, .7], [.42, .9], [.4, 1.1], [.28, 1.28], [.17, 1.38], [.24, 1.5], [.14, 1.62], [.06, 1.67]]),
      new THREE.MeshPhysicalMaterial({ color: 0xf2ece4, roughness: .35, clearcoat: .6, iridescence: .6, iridescenceIOR: 1.4, alphaMap: trous, alphaTest: .5, bumpMap: couches, bumpScale: .8, side: DS, envMapIntensity: .9 }));
    anneau(g, .17, 1.38, 0xff5a5f);
    return g;
  },
};
