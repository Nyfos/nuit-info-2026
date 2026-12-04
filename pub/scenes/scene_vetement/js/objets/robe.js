/* 1. Mannequin : vêtement rétro-futuriste */
import * as THREE from 'three';
import { GOLD, DS, box, add, lathe, anneau } from '../outils.js';
import { forme } from './mannequin.js';

export default {
  cle: 'robe', place: [-2, 0, -1.2], vue: { cy: .95, h: 1.9, d: 3.0, a: .2 },
  construire(){
    const g = new THREE.Group(); forme(g);
    add(g, lathe([[.34, .75], [.3, .95], [.2, 1.2], [.16, 1.35], [.2, 1.5], [.15, 1.62], [.06, 1.66]]),
      new THREE.MeshPhysicalMaterial({ color: 0xb76e79, metalness: .95, roughness: .22, clearcoat: 1, side: DS, envMapIntensity: .9 }));
    [-1, 1].forEach(s => { add(g, box(.24, .04, .15), GOLD(), s * .21, 1.55, 0).rotation.z = -s * .35; });   // épaulettes
    anneau(g, .17, 1.32, 0x5fffd0); anneau(g, .34, .76, 0xff5a5f);
    return g;
  },
};
