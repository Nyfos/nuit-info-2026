/* Finitions appliquées une fois tous les objets en place : ombres, puis pièce plus sombre. */

/* Tout projette/reçoit des ombres, sauf les écrans et la fenêtre ; sol et murs reçoivent seulement. */
export function ombrer(scene, murs){
  scene.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } });
  murs.forEach(w => { w.castShadow = false; w.receiveShadow = true; });
}

/* Pièce plus sombre (objets cliquables, néons et lampe laissés intacts) */
export function assombrirPiece(scene, table, rack){
  const deja = new Set();
  function assombrir(racine, f){
    racine.traverse(o => {
      if (!o.isMesh || o.userData.key) return;                                     // objets cliquables : on n'y touche pas
      const m = o.material;
      if (deja.has(m) || m.isMeshBasicMaterial || !m.emissive || m.emissive.getHex() !== 0) return;   // fenêtre, néons, abat-jour : intacts
      deja.add(m); m.color.multiplyScalar(f); m.envMapIntensity *= f;
    });
  }
  assombrir(table, .7); assombrir(rack, .7);   // les supports des objets restent un peu plus lisibles
  assombrir(scene, .6);
}
