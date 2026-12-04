/* 3. T-shirt graphique sur cintre */
import * as THREE from 'three';
import { M, GOLD, cyl, plan, add, tex, disque } from '../outils.js';

export default {
  cle: 'tshirt', place: [1, 1.28, -1.7, 1.1],
  construire(){
    const g = new THREE.Group();
    const f = new THREE.Shape(); f.moveTo(-.12, .3); f.lineTo(-.3, .25); f.lineTo(-.42, .08); f.lineTo(-.36, -.02); f.lineTo(-.25, .05); f.lineTo(-.25, -.3);
    f.lineTo(.25, -.3); f.lineTo(.25, .05); f.lineTo(.36, -.02); f.lineTo(.42, .08); f.lineTo(.3, .25); f.lineTo(.12, .3); f.quadraticCurveTo(0, .18, -.12, .3);
    add(g, new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: false }), M(0xf5f0e6, { roughness: .95 }), 0, 0, -.015);
    const imp = tex(128, 128, (c) => {
      const d = c.createRadialGradient(64, 64, 4, 64, 64, 40); d.addColorStop(0, '#ffb38a'); d.addColorStop(1, '#ff3fa8'); disque(c, 64, 64, 38, d);
      c.strokeStyle = '#5fffd0'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); c.stroke(); }
    });
    add(g, plan(.3, .3), new THREE.MeshStandardMaterial({ map: imp, transparent: true, roughness: .9 }), 0, -.04, .018);
    add(g, cyl(.006, .006, .08), GOLD(), 0, .34, 0);   // crochet du cintre
    return g;
  },
};
