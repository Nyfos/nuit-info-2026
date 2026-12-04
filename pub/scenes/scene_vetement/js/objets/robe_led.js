/* 8. Robe à couleurs programmables (les couleurs défilent sur le tissu LED) */
import * as THREE from 'three';
import { DS, plan, add, tex, remplir, disque, txt, ecran, lathe, anneau } from '../outils.js';
import { forme } from './mannequin.js';

export default {
  cle: 'robe_led', place: [-4.0, 0, .2], vue: { cy: .95, h: 1.9, d: 3.0, a: .3 },
  construire(anims){
    const g = new THREE.Group(); forme(g);
    const led = tex(256, 128, (c, w, h) => {
      const d = c.createLinearGradient(0, 0, w, 0);
      ['#ff5a5f', '#ff3fa8', '#8a5cff', '#3fa8ff', '#5fffd0', '#ffd95f', '#ff5a5f'].forEach((col, i, a) => d.addColorStop(i / (a.length - 1), col));
      c.fillStyle = d; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.4)';
      for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 1.5, h);
      for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1.5);
    }, [1, 1]);
    anims.push(t => { led.offset.x = (t * .06) % 1; });
    add(g, lathe([[.44, .7], [.36, .95], [.22, 1.2], [.17, 1.36], [.2, 1.5], [.15, 1.62], [.06, 1.66]]),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: led, emissive: 0xffffff, emissiveMap: led, emissiveIntensity: .75, roughness: .45, side: DS }));
    anneau(g, .18, 1.34, 0xffd95f);
    const pal = tex(128, 64, (c, w, h) => {
      remplir(c, w, h, 'rgba(10,10,16,.92)'); c.strokeStyle = '#b76e79'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
      ['#ff5a5f', '#ffd95f', '#5fffd0', '#3fa8ff', '#8a5cff'].forEach((col, i) => disque(c, 18 + i * 23, 28, 9, col));
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(64, 28, 13, 0, 7); c.stroke();
      c.textAlign = 'center'; txt(c, 'COULEUR', 64, 54, 'bold 11px sans-serif', '#fff');
    });
    ecran(g, plan(.22, .11), pal, .58, 1.3, .1);   // palette de l'appli
    g.rotation.y = .35;
    return g;
  },
};
