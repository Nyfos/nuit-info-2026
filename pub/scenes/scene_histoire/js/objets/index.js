/* Registre des objets cliquables. Ordre = numéro dans la liste.
   Pour ajouter un objet : créer son fichier, l'importer ici, l'ajouter à LISTE,
   et ajouter la même clé (cle) dans $objets de page.php.
   Chaque fichier exporte : { cle, place:[x,y,z,échelle], vue?:{cy,h,d,a}, construire(anims) }
   vue = cadrage du zoom : cy = hauteur visée, h = hauteur utile, d = distance, a = angle préféré (rad, + = caméra vers la droite) */
import armure from './armure.js';
import bibliotheque from './bibliotheque.js';
import machineVolante from './machine_volante.js';
import anticythere from './anticythere.js';
import vitraux from './vitraux.js';
import telescope from './telescope.js';
import babel from './babel.js';
import jardins from './jardins.js';
import bathyscaphe from './bathyscaphe.js';
import lascaux from './lascaux.js';

export const LISTE = [armure, bibliotheque, machineVolante, anticythere, vitraux, telescope, babel, jardins, bathyscaphe, lascaux];
export const VUES = Object.fromEntries(LISTE.filter(o => o.vue).map(o => [o.cle, o.vue]));

/* Construit, place et enregistre chaque objet. Renvoie { cle: groupe3D }. */
export function monter(scene, anims){
  const PICK = {};
  LISTE.forEach(({ cle, place: [x, y, z, s = 1], construire }) => {
    const g = construire(anims);
    g.position.set(x, y, z); g.scale.setScalar(s); g.userData.key = cle; scene.add(g); PICK[cle] = g;
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.userData.key = cle; } });
  });
  return PICK;
}
