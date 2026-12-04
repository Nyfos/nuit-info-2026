/* La pièce : dallage de pierre, murs en grès, plinthe et corniche dorées. Renvoie [sol, fond, gauche, droite]. */
import * as THREE from 'three';
import { M, GOLD, box, plan, add, tex } from './outils.js';

export function construirePiece(scene){
  const dalles = tex(512, 512, (g) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#a89270' : '#d6c6a2'; g.fillRect(x * 256, y * 256, 256, 256); }
    g.strokeStyle = 'rgba(90,70,45,.3)'; g.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo((i * 89) % 512, (i * 37) % 512); g.quadraticCurveTo((i * 151) % 512, (i * 211) % 512, (i * 61 + 200) % 512, (i * 97 + 120) % 512); g.stroke(); }
    g.strokeStyle = 'rgba(40,28,15,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256);
  }, [5, 5]);
  const murTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#cdb48a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,65,35,.22)'; g.lineWidth = 2; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }   // joints de pierre
    g.fillStyle = 'rgba(176,128,58,.5)'; g.fillRect(0, 0, 3, h);
  }, [10, 1]);
  const floor = new THREE.Mesh(plan(10, 10), M(0xffffff, { map: dalles, roughness: .5, envMapIntensity: .6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2);
  const wallMat = M(0xffffff, { map: murTex, roughness: .95 });
  const mur = (ry, x, z) => { const m = new THREE.Mesh(plan(10, 3.6), wallMat); m.rotation.y = ry; m.position.set(x, 1.8, z); return m; };
  const back = mur(0, 0, -3), left = mur(Math.PI / 2, -5, 2), right = mur(-Math.PI / 2, 5, 2);
  scene.add(floor, back, left, right);
  const or = GOLD();
  add(scene, box(10, .14, .05), or, 0, .07, -2.975);
  add(scene, box(10, .1, .08), or, 0, 3.5, -2.96);
  return [floor, back, left, right];
}
