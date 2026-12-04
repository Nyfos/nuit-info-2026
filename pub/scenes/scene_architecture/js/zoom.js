/* Zoom automatique de la caméra sur l'objet choisi, puis retour à la vue de base.
   Le cadrage de chaque objet (vue) est défini dans son propre fichier, dans objets/. */
import * as THREE from 'three';
import { hooks } from './ui.js';
import { VUES } from './objets/index.js';

/* Renvoie une fonction à appeler à chaque image pour faire avancer l'animation. */
export function activerZoom({ scene, camera, controls, PICK, murs, obstacles }){
  let anim = null, sauve = null;
  const voler = (pos, cib) => { anim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: cib, s: performance.now() }; };
  const rc = new THREE.Raycaster();

  /* Cherche la position de caméra qui voit l'objet sans qu'un autre objet ne s'interpose */
  function meilleureVue(k, c, s, v){
    const exclu = new Set(murs); PICK[k].traverse(o => exclu.add(o));
    const occ = []; scene.traverse(o => { if (o.isMesh && o.visible && !exclu.has(o) && o.material.opacity !== 0) occ.push(o); });
    const pts = []; [-.35, 0, .35].forEach(fx => [-.4, 0, .4].forEach(fy => pts.push(new THREE.Vector3(c.x + fx * s.x, v.cy + fy * v.h, c.z))));
    const solides = [...obstacles, ...Object.entries(PICK).filter(([n]) => n !== k).map(([, g]) => g)].map(g => new THREE.Box3().setFromObject(g).expandByScalar(.3));
    const bloque = pos => { let n = 0; pts.forEach(p => { const dir = p.clone().sub(pos), dist = dir.length(); rc.set(pos, dir.normalize()); rc.far = dist - .05; if (rc.intersectObjects(occ, false).length) n++; }); return n; };
    let best = null;
    for (const da of [0, .12, -.12, .25, -.25, .4, -.4, .55, -.55, .75, -.75, .95, -.95])
      for (const f of [1, 1.2, .85]) for (const el of [0, .3]) {
        const a = v.a + da, dd = v.d * f, pos = new THREE.Vector3(c.x + Math.sin(a) * dd, v.cy - v.d * .06 + .05 + el, c.z + Math.cos(a) * dd);
        if (Math.abs(pos.x) > 4.6 || pos.z > 5.6 || pos.z < -2.2 || pos.y < .4 || solides.some(b => b.containsPoint(pos))) continue;
        const cout = bloque(pos) * 1000 + Math.abs(da) * 60 + Math.abs(f - 1) * 40 + el * 20;
        if (!best || cout < best.cout) best = { pos, cout };
      }
    return best ? best.pos : null;
  }

  hooks.ouvrir = k => {
    if (!sauve) sauve = { pos: camera.position.clone(), tgt: controls.target.clone() };
    const b = new THREE.Box3().setFromObject(PICK[k]), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), v = VUES[k];
    if (v) {
      const pos = meilleureVue(k, c, s, v) || new THREE.Vector3(c.x + Math.sin(v.a) * v.d, v.cy - v.d * .06 + .05, c.z + Math.cos(v.a) * v.d);
      voler(pos, new THREE.Vector3(c.x, v.cy - v.d * .06, c.z)); return;
    }
    const d = Math.max(s.x, s.y, s.z * .8) * 1.9 + .55, bas = d * .06;
    voler(new THREE.Vector3(c.x, c.y - bas + .05, c.z + d), new THREE.Vector3(c.x, c.y - bas, c.z));
  };
  hooks.fermer = () => { if (sauve) { voler(sauve.pos, sauve.tgt); sauve = null; } };

  return () => {
    if (!anim) return;
    const k = Math.min(1, (performance.now() - anim.s) / 900), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(anim.p0, anim.p1, e); controls.target.lerpVectors(anim.t0, anim.t1, e); if (k >= 1) anim = null;
  };
}
