/* Toutes les lumières de la scène : salle sombre et froide, objets cliquables mis en valeur par leurs projecteurs, touches de cyan, menthe et corail. */
import * as THREE from 'three';
import { ponctuelle } from './outils.js';

/* Réglage rapide : 1 = valeur de base. Baisser (ex. 0.7) si la salle paraît trop blanche, monter si elle est trop sombre. */
const LUMINOSITE = 1;

function projecteur(scene, col, i, d, a, p, pos, cible, ombre = false){
  const s = new THREE.SpotLight(col, i * LUMINOSITE, d, a, p);
  s.position.set(...pos); s.target.position.set(...cible); s.castShadow = ombre; scene.add(s, s.target);
}

export function eclairer(scene){
  scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x9db8c0, .5 * LUMINOSITE));          // lumière ambiante froide
  const sun = new THREE.DirectionalLight(0xf4fbff, (.45) * LUMINOSITE); sun.position.set(3, 5, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 18 }); sun.shadow.bias = -.0004;
  scene.add(sun);
  // Un projecteur de vitrine par objet cliquable : [x, hauteur visée, z, z de la lampe]
  [[-3.3, 1.0, -1.7, -.2], [.2, 1.1, -1.7, -.2], [-1.9, 1.1, .1, 1.6], [1.5, 1.1, .9, 2.4], [3.3, 1.2, -1.5, .0], [3.95, 1.1, .7, 2.2], [-4.05, 1.1, .7, 2.2]].forEach(([x, y, z, zl]) =>
    projecteur(scene, 0xf2fbff, 75, 9, .55, .7, [x, 3.3, zl], [x, y, z]));
  ponctuelle(scene, 0xcfeaff, 4, 6, -1.2, 1.9, -2.4);   // lumière du jour qui entre par la fenêtre
  ponctuelle(scene, 0xff5a5f, 6, 6, 1.5, 2.3, -2.3);    // néon corail (croix médicale)
  ponctuelle(scene, 0x5fffd0, 5, 6, 2.4, 1.4, -2.0);    // lueur menthe de la potence à perfusion
  ponctuelle(scene, 0x3fc8ff, 4, 7, 0, 2.6, 1.5);       // reflet cyan de l'anneau holographique central
}
