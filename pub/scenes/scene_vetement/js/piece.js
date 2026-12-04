/* La pièce : sol en damier, murs, plinthe et corniche. Renvoie [sol, fond, gauche, droite]. */
import * as THREE from 'three';
import { M, GOLD, box, plan, add, tex } from './outils.js';

export function construirePiece(scene){
  const parquet = tex(512, 512, (g) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#15151a' : '#f2ece4'; g.fillRect(x * 256, y * 256, 256, 256); }
    g.strokeStyle = 'rgba(120,110,110,.28)'; g.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo((i * 89) % 512, (i * 37) % 512); g.quadraticCurveTo((i * 151) % 512, (i * 211) % 512, (i * 61 + 200) % 512, (i * 97 + 120) % 512); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512); g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256);
  }, [5, 5]);
  const murTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#e9dcd2'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(183,110,121,.45)'; g.fillRect(0, 0, 3, h); g.fillStyle = 'rgba(120,80,60,.07)'; g.fillRect(3, 0, 60, h);
  }, [10, 1]);

  const floor = new THREE.Mesh(plan(10, 10), M(0xffffff, { map: parquet, roughness: .12, envMapIntensity: .9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2);
  const wallMat = M(0xffffff, { map: murTex, roughness: .9 });
  const mur = (ry, x, z) => { const m = new THREE.Mesh(plan(10, 3.6), wallMat); m.rotation.y = ry; m.position.set(x, 1.8, z); return m; };
  const back = mur(0, 0, -3), left = mur(Math.PI / 2, -5, 2), right = mur(-Math.PI / 2, 5, 2);
  scene.add(floor, back, left, right);

  const or = GOLD();   // doré partagé par la plinthe et la corniche
  add(scene, box(10, .14, .05), or, 0, .07, -2.975);
  add(scene, box(10, .1, .08), or, 0, 3.5, -2.96);
  return [floor, back, left, right];
}
