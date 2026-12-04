/* Finitions appliquées une fois tous les objets en place : ombres. */

/* Tout projette/reçoit des ombres, sauf les écrans, la fenêtre, les hologrammes et les matières transparentes (verre, liquides) ;
   sol et murs reçoivent seulement. */
export function ombrer(scene, murs){
  scene.traverse(o => {
    if (!o.isMesh || o.material.isMeshBasicMaterial || o.material.transparent) return;
    o.castShadow = true; o.receiveShadow = true;
  });
  murs.forEach(w => { w.castShadow = false; w.receiveShadow = true; });
}

/* Décor plus sombre pour faire ressortir les objets cliquables (qui, eux, ne sont pas touchés).
   Néons, écrans, fenêtre et hologrammes restent intacts. Réglage : FACTEUR (1 = pas d'assombrissement). */
const FACTEUR = .42;
export function assombrirPiece(scene){
  const deja = new Set();
  scene.traverse(o => {
    if (!o.isMesh || o.userData.key) return;
    const m = o.material;
    if (deja.has(m) || m.isMeshBasicMaterial || !m.emissive || m.emissive.getHex() !== 0) return;
    deja.add(m); m.color.multiplyScalar(FACTEUR); m.envMapIntensity *= FACTEUR;
  });
}
