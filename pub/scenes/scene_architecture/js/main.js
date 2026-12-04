/* Point d'entrée : crée le rendu et la caméra, assemble la scène, lance la boucle. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { $ } from './ui.js';                       // active la fenêtre et la liste, même sans WebGL
import { eclairer } from './lumieres.js';
import { construirePiece } from './piece.js';
import { construireDecor } from './decor.js';
import { monter } from './objets/index.js';
import { ombrer, assombrirPiece } from './finitions.js';
import { activerInteraction } from './interaction.js';
import { activerZoom } from './zoom.js';

try {
  /* ---------- Rendu et caméra ---------- */
  const holder = $('scene3d');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1014);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, .1, 50); camera.position.set(0, 1.7, 6);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.2, -.5); controls.enableDamping = true; controls.enablePan = false;
  controls.enabled = false; controls.enableZoom = false; controls.enableRotate = false;

  /* ---------- Assemblage de la scène (l'ordre compte) ---------- */
  eclairer(scene);
  const murs = construirePiece(scene);
  const decor = construireDecor(scene);
  const anims = [];                                // fonctions appelées à chaque image : f(temps)
  const PICK = monter(scene, anims);               // objets cliquables
  ombrer(scene, murs);
  assombrirPiece(scene, [decor.table, decor.maquette]);
  activerInteraction({ scene, camera, dom: renderer.domElement, PICK });
  const avancerCamera = activerZoom({ scene, camera, controls, PICK, murs, obstacles: [decor.table, decor.banc, decor.maquette, decor.casques] });

  /* ---------- Taille + boucle de rendu ---------- */
  const taille = () => { const w = holder.clientWidth, hh = holder.clientHeight; renderer.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix(); };
  new ResizeObserver(taille).observe(holder); taille();
  const horloge = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const t = horloge.getElapsedTime();
    anims.forEach(f => f(t));
    avancerCamera();
    controls.update();
    renderer.render(scene, camera);
  });
} catch (err) {
  console.error(err);
  $('scene3d').innerHTML = '<p style="padding:40px;color:#f6efe7">La 3D n\'est pas disponible sur ce navigateur. Utilise la liste d\'objets ci-dessous.</p>';
}
