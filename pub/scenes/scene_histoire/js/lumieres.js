/* Toutes les lumières : ambiance chaude de musée, éclairée aux torches. */
import * as THREE from 'three';
import { ponctuelle } from './outils.js';

function projecteur(scene, col, i, d, a, p, pos, cible, ombre = false){
  const s = new THREE.SpotLight(col, i, d, a, p);
  s.position.set(...pos); s.target.position.set(...cible); s.castShadow = ombre; scene.add(s, s.target);
}

export function eclairer(scene){
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a2018, .3));
  const sun = new THREE.DirectionalLight(0xffe2b8, .7); sun.position.set(3, 5, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 18 }); sun.shadow.bias = -.0004;
  scene.add(sun);
  projecteur(scene, 0xfff0d8, 40, 9, .5, .6, [-2, 3.4, .2], [-2, 1.2, -1.2], true);
  // Projecteurs de vitrine : [x, y visé, z visé, z du projecteur]
  [[-.6, .9, .3, 1.5], [3, .8, -.5, .9], [1.1, 1.3, -1.8, .4], [4.2, 1.2, -1.5, .4], [-3.6, 1.3, -2.78, -.5], [.2, 2.4, -.4, 1.8]].forEach(([x, y, z, zl]) =>
    projecteur(scene, 0xfff0d8, 26, 8, .55, .7, [x, 3.3, zl], [x, y, z]));
  projecteur(scene, 0xfff0d8, 35, 10, .85, .8, [-4.05, 3.6, 1.4], [-4.05, .9, .25]);   // jardins suspendus
  ponctuelle(scene, 0xffe9b8, 6, 6, .6, 2, -2.3);      // lumière colorée du vitrail
  ponctuelle(scene, 0xff9a4a, 9, 6, -1.3, 2.2, -2.3);  // torche murale
  ponctuelle(scene, 0xff9a4a, 8, 6, 2.8, 1.4, -.4);    // reflet du brasero
}
