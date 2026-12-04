/* Finitions appliquées une fois tous les objets en place : ombres, puis pièce plus sombre. */

/* Tout projette/reçoit des ombres, sauf les écrans et la fenêtre ; sol et murs reçoivent seulement. */
export function ombrer(scene, murs){
  scene.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  murs.forEach(w => { w.castShadow = false; w.receiveShadow = true; });
}

/* Pièce plus sombre (objets cliquables, néons et lampes laissés intacts).
   `supports` = groupes du décor à garder un peu plus lisibles. */
export function assombrirPiece(scene, supports = []){
  const deja = new Set();
  function assombrir(racine, f){
    racine.traverse(o => {
      if (!o.isMesh || o.userData.key) return;
      const m = o.material;
      if (deja.has(m) || m.isMeshBasicMaterial || !m.emissive || m.emissive.getHex() !== 0) return;
      deja.add(m); m.color.multiplyScalar(f); m.envMapIntensity *= f;
    });
  }
  supports.forEach(s => assombrir(s, .75));
  assombrir(scene, .55);
}
