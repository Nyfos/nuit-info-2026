/* Toutes les lumières de la scène. */
import * as THREE from 'three';
import { ponctuelle } from './outils.js';

function projecteur(scene, col, i, d, a, p, pos, cible, ombre = false){
  const s = new THREE.SpotLight(col, i, d, a, p);
  s.position.set(...pos); s.target.position.set(...cible); s.castShadow = ombre; scene.add(s, s.target);
}

export function eclairer(scene){
  scene.add(new THREE.HemisphereLight(0xfff0e6, 0x2a2224, .2));
  const sun = new THREE.DirectionalLight(0xffe2b8, .7); sun.position.set(3, 5, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 18 }); sun.shadow.bias = -.0004;
  scene.add(sun);
  projecteur(scene, 0xffffff, 40, 9, .5, .6, [-2, 3.4, .2], [-2, 1.2, -1.2], true);
  // Petits projecteurs de vitrine : la pièce est sombre, mais les objets cliquables restent bien éclairés
  [[-.6, .9, .3, 1.5], [1, 1.28, -1.7, -.3], [3, .8, -.5, .9], [-3.2, 1.2, -2.88, -1.3], [4.4, 1.2, -.2, 1.3], [-1.1, 1.1, -1.6, -.3]].forEach(([x, y, z, zl]) =>
    projecteur(scene, 0xfff4e8, 26, 8, .55, .7, [x, 3.3, zl], [x, y, z]));
  projecteur(scene, 0xfff4e8, 35, 10, .85, .8, [-4.05, 3.6, 1.4], [-4.05, 1.1, -.8]);   // robe LED + veste recyclée
  ponctuelle(scene, 0xcfe6ff, 5, 6, .6, 1.9, -2.4);    // lumière du jour qui entre par la fenêtre
  ponctuelle(scene, 0xff5a5f, 10, 6, -1.3, 2.3, -2.3); // néon rose
  ponctuelle(scene, 0x5fffd0, 8, 6, 2.8, 1.4, -.4);    // néon cyan
}
