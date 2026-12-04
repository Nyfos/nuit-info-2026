/* La pièce : sol carrelé blanc brillant, murs clairs à soubassement, plinthe et corniche lumineuses. Renvoie [sol, fond, gauche, droite]. */
import * as THREE from 'three';
import { M, N, ALU, box, plan, add, tex } from './outils.js';

export function construirePiece(scene){
  const carrelage = tex(512, 512, (g) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#e4eef1' : '#f4f8f9'; g.fillRect(x * 256, y * 256, 256, 256); }
    g.fillStyle = 'rgba(63,184,201,.07)';
    for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 512, (i * 53) % 512, 2, 2);            // fines mouchetures
    g.strokeStyle = 'rgba(63,184,201,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256);   // joints
  }, [5, 5]);
  const murTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#e7f1f4'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(63,184,201,.10)'; g.fillRect(0, 0, 2, h); g.fillRect(128, 0, 2, h);   // joints verticaux des panneaux
    g.fillStyle = '#cfe3ea'; g.fillRect(0, 150, w, h - 150);                                    // soubassement
    g.fillStyle = 'rgba(63,184,201,.85)'; g.fillRect(0, 148, w, 3);                             // liseré cyan
  }, [10, 1]);

  const floor = new THREE.Mesh(plan(10, 10), M(0xffffff, { map: carrelage, roughness: .1, envMapIntensity: .9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2);
  const wallMat = M(0xffffff, { map: murTex, roughness: .9 });
  const mur = (ry, x, z) => { const m = new THREE.Mesh(plan(10, 3.6), wallMat); m.rotation.y = ry; m.position.set(x, 1.8, z); return m; };
  const back = mur(0, 0, -3), left = mur(Math.PI / 2, -5, 2), right = mur(-Math.PI / 2, 5, 2);
  scene.add(floor, back, left, right);

  add(scene, box(10, .14, .05), ALU(), 0, .07, -2.975);          // plinthe
  add(scene, box(10, .03, .02), N(0x5fffd0, 1.6), 0, .17, -2.985); // bandeau lumineux au-dessus de la plinthe
  add(scene, box(10, .1, .08), ALU(), 0, 3.5, -2.96);            // corniche
  add(scene, box(10, .03, .02), N(0xbff4ff, 2), 0, 3.43, -2.97);   // bandeau de plafond
  return [floor, back, left, right];
}
