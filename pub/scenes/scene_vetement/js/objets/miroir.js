/* 7. Miroir d'essayage virtuel */
import * as THREE from 'three';
import { M, N, GOLD, box, plan, add } from '../outils.js';

export default {
  cle: 'miroir', place: [-3.2, 0, -2.88], vue: { cy: 1.1, h: 2.0, d: 3.4, a: .25 },
  construire(){
    const g = new THREE.Group();
    add(g, box(.9, 2.1, .06), GOLD(), 0, 1.1, 0);
    add(g, plan(.78, 1.95), M(0xbfe8ff, { metalness: 1, roughness: .03, envMapIntensity: 1.5 }), 0, 1.1, .035);
    add(g, new THREE.OctahedronGeometry(.07), N(0xffb38a, 1.8), 0, 1.35, .09);
    add(g, new THREE.TorusGeometry(.14, .006, 8, 40), N(0x5fffd0, 1.8), 0, 1.35, .09);
    return g;
  },
};
