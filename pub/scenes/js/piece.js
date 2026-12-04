/* La pièce : sol en dalles de béton, murs banchés, plinthe et poutre d'acier. Renvoie [sol, fond, gauche, droite]. */
import * as THREE from 'three';
import { M, box, plan, add, tex } from './outils.js';

export function construirePiece(scene){
  const bruit = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = (i * 9301 + 49297) % 233280 / 233280, u = (i * 7919 + 104729) % 233280 / 233280; g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${a})`; g.fillRect(v * w, u * h, 2, 2); } };
  const dalles = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#a9a8a2'; g.fillRect(0, 0, w, h); bruit(g, w, h, 2500, .07);
    g.fillStyle = '#b4b3ad'; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256);
    g.strokeStyle = 'rgba(30,30,30,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  }, [5, 5]);
  const banche = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#c9c7c0'; g.fillRect(0, 0, w, h); bruit(g, w, h, 1800, .06);
    g.fillStyle = 'rgba(70,70,70,.25)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
    g.fillStyle = 'rgba(60,60,60,.55)'; [[64, 64], [448, 64], [64, 192], [448, 192]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); });
  }, [4, 3]);

  const floor = new THREE.Mesh(plan(10, 10), M(0xffffff, { map: dalles, roughness: .35, envMapIntensity: .6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2);
  const wallMat = M(0xffffff, { map: banche, roughness: .95 });
  const mur = (ry, x, z) => { const m = new THREE.Mesh(plan(10, 3.6), wallMat); m.rotation.y = ry; m.position.set(x, 1.8, z); return m; };
  const back = mur(0, 0, -3), left = mur(Math.PI / 2, -5, 2), right = mur(-Math.PI / 2, 5, 2);
  scene.add(floor, back, left, right);

  const acier = M(0x2b2f34, { metalness: .8, roughness: .45 });
  add(scene, box(10, .14, .05), acier, 0, .07, -2.975);                 // plinthe
  add(scene, box(10, .22, .14), acier, 0, 3.45, -2.93);                 // poutre IPN
  add(scene, box(10, .04, .3), acier, 0, 3.56, -2.88); add(scene, box(10, .04, .3), acier, 0, 3.34, -2.88);
  add(scene, box(10, .04, .02), M(0xff8a1f, { roughness: .5 }), 0, 3.2, -2.97);   // filet orange
  return [floor, back, left, right];
}
