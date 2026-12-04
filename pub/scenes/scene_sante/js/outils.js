/* Outils communs à toute la scène : matériaux, géométries, pose, textures dessinées. */
import * as THREE from 'three';

export const DS = THREE.DoubleSide, PI2 = Math.PI / 2;

/* ---------- Matériaux ---------- */
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: 0, envMapIntensity: .6, ...o });
export const N = (c, i = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });   // néon
export const ALU = () => M(0xc9d6dc, { metalness: .9, roughness: .25, envMapIntensity: .9 });                                       // aluminium brossé (remplace le doré de la salle Mode)
export const BLANC = () => M(0xf3f6f8, { roughness: .35, envMapIntensity: .7 });                                                    // plastique médical blanc
export const ANTHRACITE = () => M(0x1d252c, { roughness: .4, metalness: .5 });
/* Verre / liquide transparent : ne projette pas d'ombre (voir finitions.js) */
export const VERRE = (col = 0xbfeaff, op = .18) => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: .05, metalness: .1, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide });
/* Hologramme : grille fantôme lumineuse (MeshBasicMaterial : insensible à l'éclairage) */
export const HOLO = (col = 0x5fffd0, op = .5) => new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: op, depthWrite: false, toneMapped: false });

/* ---------- Géométries ---------- */
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (a, b, h, s = 32) => new THREE.CylinderGeometry(a, b, h, s);
export const sph = (r, a = 32, b = 24) => new THREE.SphereGeometry(r, a, b);
export const plan = (w, h) => new THREE.PlaneGeometry(w, h);
/* Solide de révolution à partir d'un profil [[rayon, hauteur], ...] */
export const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/* ---------- Pose ---------- */
export const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
export const groupe = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
/* Anneau lumineux posé à plat (centré en x = 0, z = 0) */
export const anneau = (p, r, y, col, i = 2.5, tube = .012, rs = 12) => { const m = add(p, new THREE.TorusGeometry(r, tube, rs, 48), N(col, i), 0, y, 0); m.rotation.x = PI2; return m; };
/* Écran / affiche : image qui ne subit ni l'éclairage ni le tone mapping (o = options du matériau) */
export const ecran = (p, geo, map, x, y, z, o = { toneMapped: false }) => add(p, geo, new THREE.MeshBasicMaterial({ map, ...o }), x, y, z);
export function ponctuelle(scene, col, i, d, x, y, z){ const l = new THREE.PointLight(col, i, d); l.position.set(x, y, z); scene.add(l); return l; }
/* Socle cylindrique avec anneau lumineux sur le dessus */
export function socle(g, r, h, col = 0x5fffd0, mat = null){
  add(g, cyl(r, r + .03, h), mat || M(0xeef3f5, { roughness: .2, metalness: .15, envMapIntensity: .9 }), 0, h / 2, 0);
  return anneau(g, r, h + .002, col, 2, .01);
}

/* ---------- Textures dessinées sur canvas ---------- */
export function tex(w, h, draw, rep){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
/* Texture animée : draw(g, w, h, temps) est rappelée ~8 fois par seconde via maj(temps). */
export function texVivante(w, h, draw){
  const map = tex(w, h, (g) => draw(g, w, h, 0)), g = map.image.getContext('2d'); let dernier = -1;
  return { map, maj(t){ const k = Math.floor(t * 8); if (k === dernier) return; dernier = k; draw(g, w, h, t); map.needsUpdate = true; } };
}
export const remplir = (c, w, h, col) => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
export const disque = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const txt = (c, s, x, y, font, col) => { c.font = font; c.fillStyle = col; c.fillText(s, x, y); };
