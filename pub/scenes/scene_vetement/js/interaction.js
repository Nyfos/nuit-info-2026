/* Souris : zones de clic invisibles, lueur + bulle au survol, clic pour ouvrir la fenêtre. */
import * as THREE from 'three';
import { box } from './outils.js';
import { $, DATA, ouvrir, hooks } from './ui.js';

export function activerInteraction({ scene, camera, dom, PICK }){
  /* Zones de clic (invisibles, un peu plus larges) */
  const cibles = [];
  Object.entries(PICK).forEach(([k, g]) => {
    g.traverse(o => { if (o.isMesh) cibles.push(o); });
    const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const hit = new THREE.Mesh(box(s.x + .1, s.y + .1, s.z + .1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.copy(c); hit.userData.key = k; scene.add(hit); cibles.push(hit);
  });

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), bulle = $('bulle');
  function cible(e){
    const r = dom.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(cibles, false)[0]; return h ? h.object.userData.key : null;
  }
  function lueur(k, on){
    if (!!PICK[k].userData.lit === on) return; PICK[k].userData.lit = on;
    PICK[k].traverse(o => {
      if (!o.isMesh || !o.material.emissive) return; const u = o.material.userData;
      if (on) { u.e = o.material.emissive.getHex(); u.i = o.material.emissiveIntensity; if (u.e === 0) { o.material.emissive.setHex(0xff9f7a); o.material.emissiveIntensity = .45; } }
      else if (u.e === 0) { o.material.emissive.setHex(0); o.material.emissiveIntensity = u.i; }
    });
  }
  hooks.survol = (k, on) => { if (PICK[k]) lueur(k, on); };

  let survol = null, depart = null;
  dom.addEventListener('pointermove', e => {
    const k = e.buttons ? null : cible(e);
    if (k !== survol) { if (survol) lueur(survol, false); survol = k; if (k) lueur(k, true); dom.style.cursor = k ? 'pointer' : 'default'; }
    if (k) { bulle.textContent = DATA[k].nom; bulle.style.display = 'block'; bulle.style.left = (e.clientX + 14) + 'px'; bulle.style.top = (e.clientY + 14) + 'px'; } else bulle.style.display = 'none';
  });
  dom.addEventListener('pointerleave', () => { bulle.style.display = 'none'; });
  dom.addEventListener('pointerdown', e => { depart = [e.clientX, e.clientY]; });
  dom.addEventListener('pointerup', e => {
    if (!depart || Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) > 5) return;
    const k = cible(e); if (k) ouvrir(k);
  });
}
