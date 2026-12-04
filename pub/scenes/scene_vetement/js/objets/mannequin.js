/* Pièces communes aux mannequins (robes et vestes). */
import * as THREE from 'three';
import { M, add, cyl, sph, lathe } from '../outils.js';

/* Socle + tige + cou + tête */
export function forme(g, rBase = .3){
  add(g, cyl(rBase - .02, rBase, .03), M(0x222233, { metalness: .6, roughness: .3 }), 0, .015, 0);
  add(g, cyl(.02, .02, .9), M(0x9a9ab8, { metalness: .9, roughness: .3 }), 0, .45, 0);
  add(g, cyl(.05, .06, .1), M(0xd8c9a8), 0, 1.7, 0); add(g, sph(.1), M(0xd8c9a8), 0, 1.84, 0);
}

/* Veste : torse + manches + col + poignets */
export function veste(g, tMat, sMat, colMat, cuffMat){
  add(g, lathe([[.215, .92], [.225, 1.0], [.215, 1.2], [.235, 1.42], [.2, 1.52], [.04, 1.6]], 40), tMat).scale.z = .62;
  [-1, 1].forEach(sx => {
    add(g, sph(.075, 20, 14), tMat, sx * .25, 1.47, 0);
    add(g, cyl(.068, .056, .6, 20), sMat, sx * .333, 1.182, 0).rotation.z = sx * .28;
    add(g, cyl(.059, .059, .05, 20), cuffMat, sx * .416, .894, 0).rotation.z = sx * .28;
  });
  add(g, new THREE.CylinderGeometry(.1, .13, .09, 28, 1, true), colMat, 0, 1.6, 0);
}
