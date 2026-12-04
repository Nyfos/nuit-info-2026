/* Toutes les lumières de la scène. */
import * as THREE from 'three';
import { ponctuelle } from './outils.js';

function projecteur(scene, col, i, d, a, p, pos, cible, ombre = false){
  const s = new THREE.SpotLight(col, i, d, a, p);
  s.position.set(...pos); s.target.position.set(...cible); s.castShadow = ombre; scene.add(s, s.target);
}

export function eclairer(scene){
  scene.add(new THREE.HemisphereLight(0xeef4ff, 0x26231f, .28));
  const sun = new THREE.DirectionalLight(0xfff0d8, .75); sun.position.set(3, 5, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 18 }); sun.shadow.bias = -.0004;
  scene.add(sun);
  // Un projecteur par objet cliquable : [x, hauteur visée, z visé, z du projecteur]
  [[-3.6, 1.1, -1.3, 1.2], [-1.5, 1.2, -1.5, 1.2], [.5, 1.0, -1.6, 1.2], [2.6, 1.0, -1.2, 1.2], [-1.9, .7, .9, 3.2], [2.1, 1.0, .9, 3.2]].forEach(([x, y, z, zl]) =>
    projecteur(scene, 0xfff6ea, 34, 9, .6, .7, [x, 3.4, zl], [x, y, z]));
  ponctuelle(scene, 0xcfe6ff, 5, 7, 3.6, 2, -2.4);     // lumière du jour par la fenêtre
  ponctuelle(scene, 0x5fd38d, 6, 6, -4.2, 2.3, -2.2);  // reflet végétal
  ponctuelle(scene, 0xff8a1f, 6, 6, 4.4, 1.4, 1.6);    // éclat orange chantier
}
