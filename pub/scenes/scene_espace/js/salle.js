/* =====================================================================
   SALLE DES ŒUVRES D'ART — la scène 3D
   Plan du fichier :
     1. Les outils (matériaux, formes, textures)
     2. Le menu et la fenêtre d'info (fonctionnent même sans 3D)
     3. Le rendu, la caméra, les lumières
     4. La salle : sol, murs, verrière zénithale
     5. Le décor : la Terre, le Soleil, les étoiles
     6. Les maquettes exposées, une par fonction
     7. La mise en place des maquettes
     8. Le survol et le clic
     9. Le déplacement de la caméra
    10. La boucle de rendu
   ===================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


/* ---------------------------------------------------------------------
   1. Les outils
   --------------------------------------------------------------------- */

// Les fiches des objets, envoyées par le PHP
const DONNEES = window.OBJETS || {};

const $ = (id) => document.getElementById(id);

// Un matériau mat ordinaire
function mat(couleur, options = {}) {
  return new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.6, metalness: 0.05, ...options });
}

// Un matériau métallique (carrosseries, structures)
function metal(couleur, rugosite = 0.25) {
  return new THREE.MeshStandardMaterial({ color: couleur, metalness: 0.95, roughness: rugosite });
}

// Un matériau lumineux (bandes LED, néons, écrans)
function neon(couleur, intensite = 2) {
  return new THREE.MeshStandardMaterial({ color: couleur, emissive: couleur, emissiveIntensity: intensite, roughness: 0.4 });
}

// Un matériau transparent (vitres, bulles, eau)
function verre(couleur = 0x0d2233, opacite = 0.45) {
  return new THREE.MeshPhysicalMaterial({
    color: couleur, metalness: 0.1, roughness: 0.05,
    transparent: true, opacity: opacite, clearcoat: 1
  });
}

const boite    = (l, h, p) => new THREE.BoxGeometry(l, h, p);
const cylindre = (rh, rb, h, s = 24) => new THREE.CylinderGeometry(rh, rb, h, s);
const bille    = (r, s = 24) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));

// Crée un objet et le range dans un parent, en une ligne
function ajouter(parent, geometrie, materiau, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometrie, materiau);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// Fabrique une image à la volée avec le canvas, pour s'en servir comme texture
function dessinerTexture(largeur, hauteur, dessin, repetition) {
  const c = document.createElement('canvas');
  c.width = largeur;
  c.height = hauteur;
  dessin(c.getContext('2d'), largeur, hauteur);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetition) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repetition[0], repetition[1]);
  }
  return t;
}


/* ---------------------------------------------------------------------
   2. Le menu et la fenêtre d'info
   Cette partie ne dépend pas de la 3D : si WebGL ne marche pas sur
   l'ordinateur du visiteur, la liste des objets reste utilisable.
   --------------------------------------------------------------------- */

let retourFocus = null;      // à quel bouton rendre le focus en fermant
let cleCourante = null;      // quel objet est ouvert en ce moment

// Ces trois fonctions seront remplacées plus bas par la partie 3D
let onOuvrir = () => {};
let onFermer = () => {};
let onSurvolMenu = () => {};

function ouvrirFiche(cle) {
  retourFocus = document.activeElement;
  cleCourante = cle;
  $('m-titre').textContent = DONNEES[cle].nom;
  $('m-annee').textContent = DONNEES[cle].annee;
  $('m-texte').textContent = DONNEES[cle].texte;
  $('bulle').style.display = 'none';
  $('fond').classList.add('ouvert');
  $('fermer').focus();
  onOuvrir(cle);
  marquerActif(cle);
}

function fermerFiche(rendreFocus = true) {
  $('fond').classList.remove('ouvert');
  if (rendreFocus && retourFocus) retourFocus.focus();
  cleCourante = null;
  onFermer();
  marquerActif(null);
}

function marquerActif(cle) {
  document.querySelectorAll('#liste-objets button').forEach(function (b) {
    b.classList.toggle('actif', b.dataset.key === cle);
  });
}

$('fermer').addEventListener('click', function () { fermerFiche(); });
$('fond').addEventListener('click', function (e) { if (e.target === $('fond')) fermerFiche(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerFiche(); });

// L'onglet qui fait coulisser le menu
const tiroir = $('tiroir');
const onglet = $('onglet');

function basculerMenu(ouvert) {
  tiroir.classList.toggle('ouvert', ouvert);
  onglet.setAttribute('aria-expanded', ouvert);
  $('chevron').textContent = ouvert ? '‹' : '›';
}

onglet.addEventListener('click', function () {
  const ouvre = !tiroir.classList.contains('ouvert');
  basculerMenu(ouvre);
  // Refermer le menu désélectionne l'objet et ramène la caméra à sa place
  if (!ouvre && cleCourante) fermerFiche(false);
});

// Les boutons de la liste : clic pour ouvrir, survol pour allumer l'objet
document.querySelectorAll('#liste-objets button').forEach(function (b) {
  const cle = b.dataset.key;
  b.addEventListener('click', function () {
    ouvrirFiche(cle);
    if (matchMedia('(max-width:700px)').matches) basculerMenu(false);
  });
  b.addEventListener('mouseenter', function () { onSurvolMenu(cle, true); });
  b.addEventListener('mouseleave', function () { onSurvolMenu(cle, false); });
  b.addEventListener('blur', function () { onSurvolMenu(cle, false); });
});


/* =====================================================================
   À partir d'ici, tout est en 3D. Si WebGL n'est pas disponible,
   le bloc catch tout en bas affiche un message et la liste suffit.
   ===================================================================== */
try {

/* ---------------------------------------------------------------------
   3. Le rendu, la caméra, les lumières
   --------------------------------------------------------------------- */

const support = $('scene3d');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
support.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03040a);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 400);
camera.position.set(0, 2.1, 7.8);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.45, -1.2);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;
controls.enableRotate = false;
controls.enabled = false;

// La salle est une coupole d'observation : peu de lumière ambiante,
// l'essentiel vient du Soleil et du reflet de la Terre.
scene.add(new THREE.HemisphereLight(0x8fa6d8, 0x0a0d18, 0.45));

// Le Soleil : une lumière crue, qui vient de la gauche
const soleil = new THREE.DirectionalLight(0xfff4e0, 2.2);
soleil.position.set(-8, 6.5, 1.5);
soleil.castShadow = true;
soleil.shadow.mapSize.set(2048, 2048);
Object.assign(soleil.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 24 });
soleil.shadow.bias = -0.0004;
scene.add(soleil);

// Le reflet bleu de la Terre, qui remonte par la baie vitrée
const refletTerre = new THREE.DirectionalLight(0x5f93ff, 0.55);
refletTerre.position.set(1, -2, -6);
scene.add(refletTerre);


/* ---------------------------------------------------------------------
   4. La salle : plancher, coupole et baie vitrée
   --------------------------------------------------------------------- */

const LARGEUR = 12;
const PROFONDEUR = 12;
const HAUTEUR = 4.6;

// Le plancher métallique, avec ses panneaux et ses rivets
const texSol = dessinerTexture(256, 256, function (g, w, h) {
  g.fillStyle = '#171c27';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(130,155,195,.22)';
  g.lineWidth = 2;
  g.strokeRect(1, 1, w - 2, h - 2);
  g.fillStyle = 'rgba(160,185,225,.14)';
  [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].forEach(function (p) {
    g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 7); g.fill();
  });
  g.fillStyle = 'rgba(255,255,255,.015)';
  g.fillRect(10, 10, w - 20, h - 20);
}, [10, 10]);

const sol = new THREE.Mesh(
  new THREE.PlaneGeometry(LARGEUR, PROFONDEUR),
  mat(0xffffff, { map: texSol, roughness: 0.3, metalness: 0.55 })
);
sol.rotation.x = -Math.PI / 2;
sol.position.set(0, 0, 3);
scene.add(sol);

// La coupole : une demi-sphère ouverte vers l'avant, côté Terre
const coque = mat(0x1d2330, { roughness: 0.55, metalness: 0.6, side: THREE.DoubleSide });

// La paroi fait le tour de la salle sauf devant, côté Terre.
const PAROI_LONGUEUR = Math.PI * 1.52;          // longueur du secteur fermé
const PAROI_DEBUT_CYLINDRE = Math.PI * 1.24;    // pour un cylindre, l'angle 0 est vers +z
const PAROI_DEBUT_SPHERE = Math.PI * 1.74;      // pour une sphère, l'angle 0 est vers -x

const voute = ajouter(scene, new THREE.SphereGeometry(8.2, 48, 24, PAROI_DEBUT_SPHERE, PAROI_LONGUEUR, 0, Math.PI / 2), coque, 0, 0, 3);
voute.scale.set(1, HAUTEUR / 8.2, 1);

// Le mur du fond et les deux côtés, qui ferment la coupole derrière le visiteur
ajouter(scene, new THREE.CylinderGeometry(8.1, 8.1, HAUTEUR, 48, 1, true, PAROI_DEBUT_CYLINDRE, PAROI_LONGUEUR),
  coque, 0, HAUTEUR / 2, 3);

// Les nervures de la coupole
for (let i = 0; i < 10; i++) {
  const a = PAROI_DEBUT_SPHERE + (i / 9) * PAROI_LONGUEUR;
  const nervure = ajouter(scene, new THREE.TorusGeometry(8.15, 0.07, 8, 40, Math.PI / 2),
    mat(0x39465c, { roughness: 0.5, metalness: 0.7 }), 0, 0, 3);
  nervure.rotation.y = -a;
  nervure.scale.set(1, HAUTEUR / 8.15, 1);
}

// La grande baie vitrée, à l'avant : c'est par là qu'on voit la Terre
const baie = new THREE.Group();
baie.position.set(0, 0, -3.1);
scene.add(baie);

const montant = mat(0x4b586e, { roughness: 0.4, metalness: 0.8 });
ajouter(baie, boite(11.5, 0.22, 0.3), montant, 0, 0.11, 0);
ajouter(baie, boite(11.5, 0.22, 0.3), montant, 0, HAUTEUR - 0.2, 0);
[-5.3, -2.65, 0, 2.65, 5.3].forEach(function (x) {
  ajouter(baie, boite(0.16, HAUTEUR, 0.26), montant, x, HAUTEUR / 2, 0);
});
// La vitre elle-même, à peine teintée
const vitre = ajouter(baie, new THREE.PlaneGeometry(11.4, HAUTEUR - 0.4),
  new THREE.MeshPhysicalMaterial({
    color: 0x9fd4ff, transparent: true, opacity: 0.06,
    roughness: 0.02, metalness: 0.1, clearcoat: 1, side: THREE.DoubleSide
  }), 0, HAUTEUR / 2, 0.02);


/* ---------------------------------------------------------------------
   5. Le décor : la Terre, le Soleil, les étoiles
   --------------------------------------------------------------------- */

const decorsAnimes = [];

// Le champ d'étoiles : des milliers de points posés sur une très grande sphère
const positionsEtoiles = [];
const couleursEtoiles = [];
const teinte = new THREE.Color();
for (let i = 0; i < 4000; i++) {
  // Une direction au hasard, bien répartie sur la sphère
  const u = Math.random() * 2 - 1;
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  const distance = 260;
  positionsEtoiles.push(Math.cos(angle) * r * distance, u * distance, Math.sin(angle) * r * distance);
  teinte.setHSL(0.55 + Math.random() * 0.12, 0.3 + Math.random() * 0.4, 0.6 + Math.random() * 0.4);
  couleursEtoiles.push(teinte.r, teinte.g, teinte.b);
}
const geoEtoiles = new THREE.BufferGeometry();
geoEtoiles.setAttribute('position', new THREE.Float32BufferAttribute(positionsEtoiles, 3));
geoEtoiles.setAttribute('color', new THREE.Float32BufferAttribute(couleursEtoiles, 3));
const etoiles = new THREE.Points(geoEtoiles, new THREE.PointsMaterial({
  size: 1.1, vertexColors: true, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false
}));
etoiles.raycast = function () {};
scene.add(etoiles);

// La Terre, vue d'en haut par la baie vitrée.
// Sa texture est peinte au canvas : continents, océans, calottes et nuages.
const texTerre = dessinerTexture(1024, 512, function (g, w, h) {
  // L'océan
  const ocean = g.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#0b2d5e');
  ocean.addColorStop(0.5, '#10539a');
  ocean.addColorStop(1, '#0b2d5e');
  g.fillStyle = ocean;
  g.fillRect(0, 0, w, h);

  // Les continents : des taches posées à la main, puis adoucies
  function continent(points, couleur) {
    g.fillStyle = couleur;
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const precedent = points[i - 1];
      const courant = points[i];
      g.quadraticCurveTo(precedent[0], precedent[1], (precedent[0] + courant[0]) / 2, (precedent[1] + courant[1]) / 2);
    }
    g.closePath();
    g.fill();
  }
  continent([[120,110],[205,95],[250,150],[215,215],[160,245],[118,200],[95,150]], '#2f6b3a');   // Amérique du Nord
  continent([[235,270],[290,290],[300,365],[262,430],[228,380],[222,310]], '#2d7340');           // Amérique du Sud
  continent([[470,110],[560,95],[640,120],[690,175],[648,210],[540,190],[478,160]], '#3b7a42');  // Europe / Asie de l'ouest
  continent([[690,120],[820,105],[900,150],[870,215],[760,205],[700,170]], '#4a7f3f');           // Asie
  continent([[480,215],[560,205],[600,275],[575,370],[515,400],[470,320],[462,255]], '#7a8a3a'); // Afrique
  continent([[800,330],[885,320],[905,380],[840,405],[795,375]], '#8a7a3c');                     // Australie

  // Les calottes polaires
  g.fillStyle = 'rgba(238,246,255,.92)';
  g.fillRect(0, 0, w, 26);
  g.fillRect(0, h - 34, w, 34);

  // Les nuages
  g.globalAlpha = 0.5;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 150; i++) {
    const x = (i * 157) % w;
    const y = 30 + ((i * 97) % (h - 70));
    g.beginPath();
    g.ellipse(x, y, 20 + (i % 7) * 9, 7 + (i % 4) * 4, (i % 5) * 0.4, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
});

// Les lumières des villes, côté nuit
const texVilles = dessinerTexture(1024, 512, function (g, w, h) {
  g.fillStyle = '#000000';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd98a';
  for (let i = 0; i < 700; i++) {
    const x = (i * 233) % w;
    const y = 40 + ((i * 149) % (h - 90));
    if ((i * 37) % 5 === 0) g.fillRect(x, y, 2.5, 2.5);
  }
});

const TERRE = { x: 3, y: -31, z: -24, r: 32 };
const terre = ajouter(scene, new THREE.SphereGeometry(TERRE.r, 64, 48),
  new THREE.MeshStandardMaterial({
    map: texTerre, emissiveMap: texVilles, emissive: 0xffd98a, emissiveIntensity: 1.6,
    roughness: 0.85, metalness: 0.0
  }), TERRE.x, TERRE.y, TERRE.z);
terre.rotation.z = 0.35;
terre.rotation.x = -0.18;
terre.rotation.y = 2.2;
terre.castShadow = false;
terre.receiveShadow = false;
terre.raycast = function () {};

// L'atmosphère : une sphère un peu plus grande, vue de l'intérieur,
// qui donne le liseré bleu sur le bord du globe.
const atmosphere = ajouter(scene, new THREE.SphereGeometry(TERRE.r * 1.025, 48, 32),
  new THREE.MeshBasicMaterial({
    color: 0x5aa0ff, transparent: true, opacity: 0.16, side: THREE.BackSide
  }), TERRE.x, TERRE.y, TERRE.z);
atmosphere.raycast = function () {};

// Le Soleil est hors champ, en haut à gauche : il éclaire la Terre du côté
// que l'on voit. On garde seulement sa lueur, qui déborde dans la baie.
const lueurSoleil = ajouter(scene, bille(26, 24),
  new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.1 }), -120, 95, 25);
lueurSoleil.raycast = function () {};

// La Terre tourne lentement sur elle-même
decorsAnimes.push(function (t) {
  terre.rotation.y = 2.2 + t * 0.012;
});

// Le bandeau de titre, au-dessus de la baie
const texTitre = dessinerTexture(512, 100, function (g) {
  g.font = 'bold 44px Segoe UI, Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = '#6ee0ff';
  g.shadowBlur = 22;
  g.fillStyle = '#e9f8ff';
  g.fillText('ESPACE  2046', 256, 38);
  g.shadowBlur = 0;
  g.font = '20px Segoe UI, Arial';
  g.fillStyle = '#7b88a8';
  g.fillText('2 0 0 6   —   2 0 4 6', 256, 78);
});
ajouter(scene, new THREE.PlaneGeometry(3.4, 0.66),
  new THREE.MeshBasicMaterial({ map: texTitre, transparent: true, toneMapped: false }), 0, HAUTEUR - 0.6, -3.05);

// Les socles des maquettes : un pied, un plateau de verre, un cercle lumineux
function socle(x, z, hauteur, rayon) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  ajouter(g, cylindre(rayon * 0.8, rayon, 0.07, 28), mat(0x2a3140, { roughness: 0.4, metalness: 0.7 }), 0, 0.035, 0);
  ajouter(g, cylindre(rayon * 0.3, rayon * 0.4, hauteur - 0.1, 20), mat(0x343d4e, { roughness: 0.4, metalness: 0.7 }), 0, hauteur / 2, 0);
  ajouter(g, cylindre(rayon * 0.78, rayon * 0.78, 0.05, 28), verre(0x9fd4ff, 0.3), 0, hauteur, 0);
  const anneau = ajouter(g, new THREE.TorusGeometry(rayon * 0.78, 0.012, 8, 36), neon(0x6ee0ff, 1.6), 0, hauteur + 0.03, 0);
  anneau.rotation.x = Math.PI / 2;
  scene.add(g);
}

// Deux bornes d'information, le long du mur arrière
function borne(x, z, rotation, titre) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  ajouter(g, cylindre(0.24, 0.3, 0.07, 22), mat(0x2a3140, { roughness: 0.4, metalness: 0.7 }), 0, 0.035, 0);
  ajouter(g, boite(0.56, 1.25, 0.09), mat(0x1a2130, { roughness: 0.5 }), 0, 0.72, 0);
  const tex = dessinerTexture(128, 256, function (c, w, h) {
    c.fillStyle = '#04111c';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#6ee0ff';
    c.font = 'bold 15px Segoe UI, Arial';
    c.fillText(titre, 10, 26);
    c.globalAlpha = 0.5;
    for (let i = 0; i < 8; i++) c.fillRect(10, 52 + i * 20, 24 + (i * 31) % 78, 8);
    c.globalAlpha = 1;
    c.strokeStyle = '#6ee0ff';
    c.lineWidth = 2;
    c.strokeRect(8, 40, w - 16, 180);
  });
  ajouter(g, new THREE.PlaneGeometry(0.46, 1.05),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.74, 0.048);
  scene.add(g);
}
borne(-5.2, 3.4, 0.7, 'HISTOIRE');
borne(5.2, 3.4, -0.7, 'MISSIONS');

// Une main courante, le long de la baie vitrée
const rampe = new THREE.Group();
rampe.position.set(0, 0, -2.4);
ajouter(rampe, cylindre(0.035, 0.035, 9.5, 14), mat(0x6a7788, { metalness: 0.8, roughness: 0.3 }), 0, 1.0, 0).rotation.z = Math.PI / 2;
[-4.2, -2.1, 0, 2.1, 4.2].forEach(function (x) {
  ajouter(rampe, cylindre(0.03, 0.035, 1.0, 10), mat(0x4b586e, { metalness: 0.8, roughness: 0.35 }), x, 0.5, 0);
});
scene.add(rampe);


/* ---------------------------------------------------------------------
   6. Les maquettes exposées
   Chaque fonction fabrique une maquette et lui donne son animation,
   rangée dans groupe.userData.animer(temps, force).
   « force » vaut 0 quand la souris est ailleurs et monte vers 1 quand
   elle est sur la maquette : c'est ce qui amplifie l'animation au survol.
   Les animations qui changent de vitesse accumulent le temps dans leur
   propre horloge, sinon elles sauteraient à l'arrivée de la souris.
   --------------------------------------------------------------------- */

// Un panneau solaire : la grille bleue qu'on retrouve sur plusieurs maquettes
function panneauSolaire(parent, largeur, hauteur, x, y, z) {
  const texPanneau = dessinerTexture(64, 64, function (g, w, h) {
    g.fillStyle = '#0d2a5e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,180,255,.5)';
    g.lineWidth = 1.5;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke();
    }
    g.fillStyle = 'rgba(160,210,255,.14)';
    g.fillRect(2, 2, w - 4, 10);
  }, [Math.max(1, Math.round(largeur * 4)), Math.max(1, Math.round(hauteur * 4))]);

  const p = ajouter(parent, boite(largeur, 0.012, hauteur),
    new THREE.MeshStandardMaterial({ map: texPanneau, roughness: 0.25, metalness: 0.8 }), x, y, z);
  ajouter(parent, boite(largeur + 0.03, 0.02, 0.025), metal(0x9aa6b8, 0.4), x, y, z - hauteur / 2);
  ajouter(parent, boite(largeur + 0.03, 0.02, 0.025), metal(0x9aa6b8, 0.4), x, y, z + hauteur / 2);
  return p;
}

// --- La capsule de tourisme spatial ---
function creerCapsuleSpatiale() {
  const g = new THREE.Group();
  const blanc = mat(0xf3f6fa, { metalness: 0.35, roughness: 0.35 });
  const sombre = mat(0x252c34, { metalness: 0.5, roughness: 0.6 });

  // Le bouclier thermique, noirci par la rentrée dans l'atmosphère
  ajouter(g, cylindre(0.66, 0.44, 0.22, 32), mat(0x1a1d21, { metalness: 0.4, roughness: 0.85 }), 0, 0.11, 0);
  ajouter(g, new THREE.TorusGeometry(0.66, 0.03, 10, 36), sombre, 0, 0.22, 0).rotation.x = Math.PI / 2;

  // Le corps : un cône tronqué, large en bas et plus étroit en haut
  const BAS = 0.22, HAUT = 1.25, R_BAS = 0.66, R_HAUT = 0.40;
  ajouter(g, cylindre(R_HAUT, R_BAS, HAUT - BAS, 32), blanc, 0, (BAS + HAUT) / 2, 0);

  // L'inclinaison de la paroi, pour y poser les hublots bien à plat
  const pente = Math.atan2(R_BAS - R_HAUT, HAUT - BAS);

  // Trois grands hublots, comme sur les capsules de tourisme spatial
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + 0.5;
    const hublot = new THREE.Group();
    hublot.rotation.y = angle;
    g.add(hublot);

    // À mi-hauteur du cône, le rayon vaut la moyenne des deux rayons
    const support = new THREE.Group();
    support.position.set(0, 0.78, (R_BAS + R_HAUT) / 2 - 0.01);
    support.rotation.x = -pente;
    hublot.add(support);

    ajouter(support, new THREE.CircleGeometry(0.19, 28), verre(0x0b1a26, 0.85), 0, 0, 0.02);
    ajouter(support, new THREE.TorusGeometry(0.19, 0.025, 10, 28), metal(0xb9c3cf, 0.3), 0, 0, 0.02);
    // Le reflet du hublot
    const reflet = ajouter(support, new THREE.CircleGeometry(0.14, 24), neon(0x9fd8f0, 0.5), -0.04, 0.04, 0.03);
    reflet.material.transparent = true;
    reflet.material.opacity = 0.3;
  }

  // Le bandeau sombre sous les hublots et les renforts verticaux
  ajouter(g, cylindre(0.53, 0.57, 0.07, 32), sombre, 0, 0.42, 0);
  for (let i = 0; i < 6; i++) {
    // Chaque renfort est rangé dans un groupe tourné autour de la capsule,
    // puis incliné de la même pente que la paroi pour rester collé dessus.
    const bras = new THREE.Group();
    bras.rotation.y = (i / 6) * Math.PI * 2;
    g.add(bras);
    const renfort = ajouter(bras, boite(0.05, 0.98, 0.025), sombre, 0, 0.74, 0.535);
    renfort.rotation.x = -pente;
  }

  // Le haut : écoutille, anneau d'amarrage et antenne
  ajouter(g, cylindre(0.34, 0.40, 0.22, 32), blanc, 0, 1.34, 0);
  ajouter(g, cylindre(0.3, 0.3, 0.05, 32), sombre, 0, 1.47, 0);
  ajouter(g, new THREE.TorusGeometry(0.3, 0.03, 10, 32), metal(0xb9c3cf, 0.3), 0, 1.5, 0).rotation.x = Math.PI / 2;
  ajouter(g, cylindre(0.012, 0.012, 0.3, 8), metal(0x9aa6b4, 0.3), 0.18, 1.64, 0);
  ajouter(g, bille(0.03, 12), neon(0xff5a5f, 2), 0.18, 1.8, 0);

  // Quatre petits propulseurs de manœuvre
  const propulseurs = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    const t = ajouter(g, cylindre(0.045, 0.03, 0.09, 12), metal(0x8d98a6, 0.3),
      Math.cos(a) * 0.4, 1.2, Math.sin(a) * 0.4);
    t.rotation.z = -Math.cos(a) * 0.9;
    t.rotation.x = Math.sin(a) * 0.9;
    propulseurs.push(ajouter(g, bille(0.035, 10), neon(0x9fd8f0, 1.5),
      Math.cos(a) * 0.45, 1.24, Math.sin(a) * 0.45));
  }

  // La lueur orange sous le bouclier
  const lueur = ajouter(g, new THREE.RingGeometry(0.3, 0.68, 36), neon(0xff8a4f, 1.4), 0, 0.03, 0);
  lueur.rotation.x = -Math.PI / 2;
  lueur.material.transparent = true;

  // On compte le temps nous-mêmes : si on multipliait le temps par une
  // vitesse qui change au survol, la capsule sauterait d'un coup au moment
  // où la souris arrive dessus, puis au moment où elle s'en va.
  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.12 + f * 0.5);

    // Elle tourne doucement sur son berceau, plus vite au survol
    g.rotation.y = g.userData.ryBase + horloge;
    g.position.y = g.userData.yBase + f * 0.12;
    lueur.material.opacity = 0.35 + Math.sin(t * 2) * 0.1 + f * 0.4;
    propulseurs.forEach(function (pr, i) {
      pr.material.emissiveIntensity = 1.2 + f * 2.5 + Math.sin(t * 4 + i) * 0.3;
    });
  };
  return g;
}

// --- L'hôtel spatial ---
function creerHotelSpatial() {
  const g = new THREE.Group();
  const blanc = mat(0xdfe4ec, { metalness: 0.5, roughness: 0.35 });
  const sombre = mat(0x39414f, { metalness: 0.7, roughness: 0.4 });

  // L'anneau tourne : on le range à part pour le faire tourner seul
  const anneau = new THREE.Group();
  g.add(anneau);

  // La roue est dressée dans le plan XY : son axe est l'axe Z, celui du moyeu
  ajouter(anneau, new THREE.TorusGeometry(1.15, 0.2, 20, 64), blanc);
  ajouter(anneau, new THREE.TorusGeometry(1.15, 0.035, 10, 64), sombre, 0, 0, 0.17);
  ajouter(anneau, new THREE.TorusGeometry(1.15, 0.035, 10, 64), sombre, 0, 0, -0.17);

  // Les hublots éclairés, tout autour de la jante
  const matHublot = neon(0xffc978, 2);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const h = ajouter(anneau, boite(0.085, 0.1, 0.03), matHublot,
      Math.cos(a) * 1.33, Math.sin(a) * 1.33, 0);
    h.rotation.z = a;
  }

  // Les rayons qui relient la jante au moyeu
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rayon = ajouter(anneau, boite(1.05, 0.05, 0.05), sombre,
      Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0);
    rayon.rotation.z = a;
  }

  // Le moyeu, au centre, où s'amarre la navette
  ajouter(g, cylindre(0.22, 0.22, 0.55, 24), blanc).rotation.x = Math.PI / 2;
  ajouter(g, new THREE.TorusGeometry(0.23, 0.03, 10, 28), sombre, 0, 0, 0.27).rotation.x = 0;
  ajouter(g, new THREE.TorusGeometry(0.23, 0.03, 10, 28), sombre, 0, 0, -0.27).rotation.x = 0;

  // Le bras d'amarrage, avec son module au bout
  ajouter(g, boite(0.08, 0.08, 1.0), sombre, 0.75, 0, 0).rotation.y = Math.PI / 2;
  const module = ajouter(g, cylindre(0.17, 0.17, 0.75, 20), blanc, 1.3, 0, 0);
  module.rotation.z = Math.PI / 2;
  for (let i = 0; i < 7; i++) {
    ajouter(g, boite(0.055, 0.05, 0.02), neon(0xffc978, 2), 1.0 + i * 0.1, 0, 0.17);
  }

  // Les panneaux solaires, de part et d'autre du moyeu
  [-1, 1].forEach(function (cote) {
    ajouter(g, boite(0.04, 0.04, 0.4), sombre, 0, cote * 0.3, 0).rotation.x = Math.PI / 2;
    panneauSolaire(g, 0.9, 0.55, 0, cote * 0.55, 0);
  });

  // La navette, qui vient s'amarrer
  const navette = new THREE.Group();
  navette.position.set(2.5, -0.35, 0.3);
  navette.rotation.y = -0.25;
  g.add(navette);
  const fuselage = ajouter(navette, cylindre(0.075, 0.09, 0.62, 16), blanc);
  fuselage.rotation.z = Math.PI / 2;
  ajouter(navette, new THREE.ConeGeometry(0.075, 0.26, 16), blanc, -0.42, 0, 0).rotation.z = Math.PI / 2;
  [-1, 1].forEach(function (cote) {
    const aile = ajouter(navette, boite(0.26, 0.015, 0.3), blanc, 0.16, -0.02, cote * 0.18);
    aile.rotation.x = cote * 0.1;
  });
  ajouter(navette, boite(0.12, 0.2, 0.015), blanc, 0.3, 0.1, 0);
  const reacteur = ajouter(navette, cylindre(0.05, 0.035, 0.1, 12), neon(0x8fd4ff, 2), 0.37, 0, 0);
  reacteur.rotation.z = Math.PI / 2;

  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.35 + f * 0.9);

    // L'anneau tourne : c'est ce qui crée la gravité à bord
    anneau.rotation.z = horloge;
    matHublot.emissiveIntensity = 1.8 + Math.sin(horloge * 2) * 0.25 + f * 1.6;

    // La navette approche du moyeu quand on survole la maquette
    navette.position.x = 2.5 - f * 1.0;
    navette.position.y = -0.35 + f * 0.3;
    reacteur.material.emissiveIntensity = 1.6 + f * 2.5;

    g.position.y = g.userData.yBase + Math.sin(horloge * 0.8) * 0.02;
  };
  return g;
}

// --- Le vaisseau interstellaire ---
function creerVaisseauInterstellaire() {
  const g = new THREE.Group();
  const coque = mat(0x5e6878, { metalness: 0.85, roughness: 0.3 });
  const sombre = mat(0x20242c, { metalness: 0.8, roughness: 0.45 });

  // La coque principale, longue et effilée
  const corps = ajouter(g, cylindre(0.17, 0.26, 2.5, 8), coque);
  corps.rotation.z = Math.PI / 2;
  const proue = ajouter(g, new THREE.ConeGeometry(0.17, 0.9, 8), coque, 1.7, 0, 0);
  proue.rotation.z = -Math.PI / 2;

  // Les arêtes du dessus et du dessous, qui cassent le côté « tube »
  ajouter(g, boite(2.3, 0.1, 0.12), sombre, 0.1, 0.2, 0);
  ajouter(g, boite(2.1, 0.09, 0.1), sombre, 0, -0.22, 0);

  // Les bandes lumineuses des flancs
  const bandes = [];
  [-1, 1].forEach(function (cote) {
    bandes.push(ajouter(g, boite(1.7, 0.035, 0.02), neon(0xb46bff, 2), 0.1, 0.02, cote * 0.21));
    for (let i = 0; i < 9; i++) {
      ajouter(g, boite(0.05, 0.05, 0.015), neon(0x6ee0ff, 1.6), -0.5 + i * 0.21, -0.08, cote * 0.21);
    }
  });

  // Le poste de pilotage, un dôme bleu sur le dessus de la proue
  const dome = ajouter(g, bille(0.18, 20), neon(0x4fb6ff, 1.6), 1.0, 0.2, 0);
  dome.scale.set(1, 0.55, 0.8);
  ajouter(g, new THREE.TorusGeometry(0.19, 0.02, 8, 28), coque, 1.0, 0.13, 0).rotation.x = Math.PI / 2;

  // Les nacelles de propulsion, portées par des pylônes
  const tuyeres = [];
  [-1, 1].forEach(function (cote) {
    const pylone = ajouter(g, boite(0.5, 0.05, 0.4), sombre, -0.5, 0.02, cote * 0.35);
    pylone.rotation.x = cote * 0.25;
    const nacelle = ajouter(g, cylindre(0.1, 0.13, 1.1, 14), coque, -0.75, 0.05, cote * 0.62);
    nacelle.rotation.z = Math.PI / 2;
    ajouter(g, new THREE.ConeGeometry(0.1, 0.3, 14), coque, -0.1, 0.05, cote * 0.62).rotation.z = -Math.PI / 2;
    ajouter(g, boite(0.7, 0.025, 0.02), neon(0x6ee0ff, 2), -0.75, 0.16, cote * 0.62);
    const flamme = ajouter(g, cylindre(0.09, 0.16, 0.5, 14), neon(0x8fd4ff, 3), -1.5, 0.05, cote * 0.62);
    flamme.rotation.z = Math.PI / 2;
    flamme.material.transparent = true;
    tuyeres.push(flamme);
  });

  // La tuyère centrale
  const flammeCentre = ajouter(g, cylindre(0.14, 0.26, 0.7, 16), neon(0xb46bff, 3), -1.6, 0, 0);
  flammeCentre.rotation.z = Math.PI / 2;
  flammeCentre.material.transparent = true;
  tuyeres.push(flammeCentre);

  g.userData.animer = function (t, f) {
    // Le vaisseau roule légèrement, comme en vol
    g.rotation.z = Math.sin(t * 0.5) * 0.04;
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.3) * 0.05;
    g.position.y = g.userData.yBase + Math.sin(t * 0.9) * 0.03 + f * 0.12;

    bandes.forEach(function (b, i) {
      b.material.emissiveIntensity = 1.8 + Math.sin(t * 2 + i) * 0.4 + f * 2;
    });
    // Au survol, il met les gaz : les flammes s'allongent
    tuyeres.forEach(function (fl, i) {
      fl.scale.x = 1 + f * 2.2 + Math.sin(t * 8 + i) * 0.08;
      fl.material.opacity = 0.75 + f * 0.25;
      fl.material.emissiveIntensity = 2.4 + f * 2.5;
    });
    dome.material.emissiveIntensity = 1.4 + Math.sin(t * 1.6) * 0.25 + f * 1.4;
  };
  return g;
}

// --- L'ascenseur spatial ---
function creerAscenseurSpatial() {
  const g = new THREE.Group();
  const blanc = mat(0xd8dde6, { metalness: 0.5, roughness: 0.35 });
  const sombre = mat(0x343c49, { metalness: 0.7, roughness: 0.4 });

  // La station, en haut du câble
  const station = new THREE.Group();
  station.position.y = 1.05;
  g.add(station);

  const poutre = ajouter(station, boite(0.09, 0.09, 1.7), sombre);
  // Trois modules cylindriques
  [-0.5, 0.05, 0.6].forEach(function (z, i) {
    const module = ajouter(station, cylindre(0.17 - i * 0.015, 0.17 - i * 0.015, 0.5, 18), blanc, 0, 0.16, z);
    module.rotation.x = Math.PI / 2;
    ajouter(station, new THREE.TorusGeometry(0.175 - i * 0.015, 0.02, 8, 24), sombre, 0, 0.16, z + 0.24);
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      ajouter(station, boite(0.035, 0.035, 0.012), neon(0xffd58a, 2),
        Math.cos(a) * 0.175, 0.16 + Math.sin(a) * 0.175, z);
    }
  });

  // Les deux roues d'habitation, qui tournent
  const roues = [];
  [-0.72, 0.72].forEach(function (z) {
    const roue = new THREE.Group();
    roue.position.set(0, 0.16, z);
    station.add(roue);
    const jante = ajouter(roue, new THREE.TorusGeometry(0.33, 0.055, 12, 36), blanc);
    jante.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const bras = ajouter(roue, boite(0.03, 0.3, 0.03), sombre, 0, Math.cos(a) * 0.17, Math.sin(a) * 0.17);
      bras.rotation.x = -a;
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ajouter(roue, boite(0.016, 0.05, 0.05), neon(0xffd58a, 2), 0, Math.cos(a) * 0.37, Math.sin(a) * 0.37);
    }
    roues.push(roue);
  });

  // Les panneaux solaires de la station
  [-1, 1].forEach(function (cote) {
    const p = panneauSolaire(station, 0.75, 0.5, cote * 0.62, 0.1, 0.1);
    p.rotation.z = cote * 0.25;
  });

  // Le câble, qui descend vers la Terre
  const cable = ajouter(g, cylindre(0.012, 0.012, 3.4, 8), mat(0x9aa6b8, { metalness: 0.8, roughness: 0.3 }), 0, -0.75, 0);
  cable.rotation.z = 0.1;

  // La cabine, qui monte le long du câble
  const cabine = new THREE.Group();
  g.add(cabine);
  ajouter(cabine, cylindre(0.1, 0.1, 0.26, 14), blanc);
  ajouter(cabine, new THREE.TorusGeometry(0.105, 0.016, 8, 20), sombre, 0, 0.11, 0);
  ajouter(cabine, new THREE.TorusGeometry(0.105, 0.016, 8, 20), sombre, 0, -0.11, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ajouter(cabine, boite(0.035, 0.05, 0.012), neon(0x8fd4ff, 2), Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1).rotation.y = -a;
  }

  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.1 + f * 0.35);

    roues.forEach(function (r, i) { r.rotation.x = t * (0.3 + f * 0.8) * (i ? -1 : 1); });

    // La cabine remonte le long du câble, puis repart du bas
    const montee = horloge % 1;
    cabine.position.set(0.1 - montee * 0.22, -2.3 + montee * 3.2, 0);
    cabine.rotation.z = 0.1;

    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.25) * 0.08;
  };
  return g;
}

// --- La ville dans l'espace ---
function creerVilleSpatiale() {
  const g = new THREE.Group();
  const coque = mat(0x9aa4b4, { metalness: 0.8, roughness: 0.35 });

  // Le cylindre, vu de l'extérieur et de l'intérieur
  const LONGUEUR = 2.6;
  const RAYON = 0.95;

  const exterieur = ajouter(g, new THREE.CylinderGeometry(RAYON, RAYON, LONGUEUR, 48, 1, true), coque);
  exterieur.rotation.z = Math.PI / 2;
  exterieur.material.side = THREE.DoubleSide;

  // L'intérieur : une texture de terres cultivées, de lacs et de villes,
  // peinte en bandes dans le sens de la longueur du cylindre.
  const texInterieur = dessinerTexture(512, 256, function (gc, w, h) {
    gc.fillStyle = '#2f5a33';
    gc.fillRect(0, 0, w, h);
    // Six bandes : alternance de terres, de villes et de vitres
    const bandes = ['#3f7a3f', '#2a2f38', '#5e8b3a', '#1f4f6e', '#4b7f3c', '#2a2f38'];
    for (let i = 0; i < 6; i++) {
      gc.fillStyle = bandes[i];
      gc.fillRect(0, i * (h / 6), w, h / 6);
    }
    // Les parcelles cultivées
    for (let i = 0; i < 260; i++) {
      const x = (i * 71) % w;
      const y = (i * 53) % h;
      gc.fillStyle = ['rgba(120,170,70,.6)', 'rgba(90,140,60,.6)', 'rgba(160,180,80,.5)'][i % 3];
      gc.fillRect(x, y, 22 + (i % 5) * 9, 11 + (i % 3) * 6);
    }
    // Les lacs
    gc.fillStyle = '#1b6a94';
    [[70, 60], [210, 150], [360, 90], [450, 190]].forEach(function (p, i) {
      gc.beginPath();
      gc.ellipse(p[0], p[1], 26 + i * 6, 14 + i * 3, i, 0, 7);
      gc.fill();
    });
    // Les quartiers habités
    gc.fillStyle = 'rgba(225,235,245,.85)';
    for (let i = 0; i < 220; i++) {
      const x = (i * 137) % w;
      const y = (i * 97) % h;
      if ((i * 29) % 3 === 0) gc.fillRect(x, y, 5, 5);
    }
    // Les longues vitres qui laissent entrer le Soleil
    gc.fillStyle = 'rgba(190,230,255,.3)';
    [0.5, 2.5, 4.5].forEach(function (i) { gc.fillRect(0, i * (h / 6) - 5, w, 10); });
  });

  const interieur = ajouter(g, new THREE.CylinderGeometry(RAYON - 0.02, RAYON - 0.02, LONGUEUR - 0.05, 48, 1, true),
    new THREE.MeshStandardMaterial({
      map: texInterieur, side: THREE.BackSide, roughness: 0.85,
      emissiveMap: texInterieur, emissive: 0xffffff, emissiveIntensity: 0.35
    }));
  interieur.rotation.z = Math.PI / 2;
  interieur.rotation.x = Math.PI / 2;

  // Les deux anneaux de bout, qui donnent l'ouverture
  [-1, 1].forEach(function (cote) {
    const bague = ajouter(g, new THREE.TorusGeometry(RAYON, 0.07, 14, 48), coque, cote * LONGUEUR / 2, 0, 0);
    bague.rotation.y = Math.PI / 2;
    const bague2 = ajouter(g, new THREE.TorusGeometry(RAYON * 0.82, 0.05, 12, 48), mat(0x6a7788, { metalness: 0.8, roughness: 0.3 }), cote * (LONGUEUR / 2 - 0.18), 0, 0);
    bague2.rotation.y = Math.PI / 2;
  });

  // Les nervures extérieures
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ajouter(g, boite(LONGUEUR, 0.05, 0.08), mat(0x6a7788, { metalness: 0.8, roughness: 0.35 }),
      0, Math.cos(a) * RAYON, Math.sin(a) * RAYON).rotation.x = -a;
  }

  // Les miroirs qui renvoient la lumière du Soleil à l'intérieur
  const miroirs = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const bras = new THREE.Group();
    bras.rotation.x = -a;
    g.add(bras);
    ajouter(bras, boite(0.05, 0.75, 0.05), coque, LONGUEUR / 2 - 0.1, RAYON + 0.35, 0);
    const miroir = ajouter(bras, boite(1.1, 0.02, 0.85),
      mat(0xe8f2ff, { metalness: 1, roughness: 0.05 }), LONGUEUR / 2 - 0.1, RAYON + 0.75, 0);
    miroir.rotation.z = 0.4;
    miroirs.push(miroir);
  }

  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.22 + f * 0.7);

    // Le cylindre tourne sur son axe : c'est ce qui tient les habitants au sol
    g.rotation.x = horloge;
    interieur.material.emissiveIntensity = 0.35 + f * 0.6;
    g.position.y = g.userData.yBase + Math.sin(t * 0.6) * 0.015;
  };
  return g;
}

// --- La centrale solaire spatiale ---
function creerCentraleSolaire() {
  const g = new THREE.Group();
  const structure = mat(0x8a94a6, { metalness: 0.85, roughness: 0.3 });

  // Le moyeu central, qui concentre l'énergie
  ajouter(g, cylindre(0.2, 0.26, 0.3, 20), structure, 0, 0, 0);
  const collecteur = ajouter(g, bille(0.15, 20), neon(0xfff0b0, 3), 0, 0.2, 0);
  ajouter(g, new THREE.TorusGeometry(0.3, 0.03, 10, 32), structure, 0, 0, 0).rotation.x = Math.PI / 2;

  // Le grand disque de panneaux : huit secteurs, comme sur la photo
  const panneaux = [];
  const texSecteur = dessinerTexture(128, 128, function (gc, w, h) {
    gc.fillStyle = '#0b2550';
    gc.fillRect(0, 0, w, h);
    gc.strokeStyle = 'rgba(120,180,255,.45)';
    gc.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      gc.beginPath(); gc.moveTo(i * 16, 0); gc.lineTo(i * 16, h); gc.stroke();
      gc.beginPath(); gc.moveTo(0, i * 16); gc.lineTo(w, i * 16); gc.stroke();
    }
    gc.fillStyle = 'rgba(180,220,255,.1)';
    gc.fillRect(0, 0, w, h / 2);
  });

  for (let i = 0; i < 8; i++) {
    const secteur = new THREE.Group();
    secteur.rotation.y = (i / 8) * Math.PI * 2;
    g.add(secteur);

    // Un secteur est un anneau partiel, posé à plat
    const forme = new THREE.RingGeometry(0.35, 1.5, 12, 3, 0, Math.PI * 2 / 8 - 0.06);
    const p = ajouter(secteur, forme, new THREE.MeshStandardMaterial({
      map: texSecteur, roughness: 0.25, metalness: 0.85, side: THREE.DoubleSide
    }), 0, 0, 0);
    p.rotation.x = -Math.PI / 2;
    panneaux.push(p);

    // Les bras qui tiennent le secteur
    const bras = ajouter(secteur, boite(1.2, 0.025, 0.025), structure, 0.9, 0.02, 0);
    bras.rotation.y = -Math.PI / 8;
  }

  // Le faisceau renvoyé vers la Terre
  const faisceau = ajouter(g, cylindre(0.05, 0.3, 4.5, 14), neon(0xfff0b0, 2.5), 0, -2.3, 0);
  faisceau.material.transparent = true;
  faisceau.material.opacity = 0.35;
  faisceau.rotation.z = 0.12;

  g.userData.animer = function (t, f) {
    // Le disque pivote lentement pour rester face au Soleil
    g.rotation.y = g.userData.ryBase + t * 0.05;
    g.rotation.z = 0.25 + Math.sin(t * 0.4) * 0.02;
    collecteur.material.emissiveIntensity = 2.6 + Math.sin(t * 2) * 0.4 + f * 2.5;
    // Au survol, le faisceau d'énergie devient bien visible
    faisceau.material.opacity = 0.3 + Math.sin(t * 3) * 0.05 + f * 0.45;
    faisceau.scale.set(1 + f * 0.5, 1, 1 + f * 0.5);
  };
  return g;
}

// --- La mine sur astéroïde ---
function creerMineAsteroide() {
  const g = new THREE.Group();

  // Le caillou : une sphère dont on déforme les sommets au hasard,
  // pour qu'elle n'ait plus rien d'une bille.
  const geoRoche = new THREE.IcosahedronGeometry(0.9, 3);
  const sommets = geoRoche.attributes.position;
  const point = new THREE.Vector3();
  for (let i = 0; i < sommets.count; i++) {
    point.fromBufferAttribute(sommets, i);
    const bosse =
      Math.sin(point.x * 3.1) * Math.cos(point.y * 2.7) * 0.11 +
      Math.sin(point.y * 5.3 + point.z * 4.1) * 0.06 +
      Math.cos(point.z * 7.9) * 0.03;
    point.multiplyScalar(1 + bosse);
    sommets.setXYZ(i, point.x, point.y * 0.82, point.z);
  }
  geoRoche.computeVertexNormals();

  const roche = ajouter(g, geoRoche, mat(0x6a6054, { roughness: 0.95, metalness: 0.1 }));

  // Les cratères et les veines de métal
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const b = Math.sin(i * 2.3) * 0.7;
    const direction = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) * 0.8, Math.sin(a) * Math.cos(b));
    const cratere = ajouter(g, bille(0.12 + (i % 3) * 0.05, 14), mat(0x4e463c, { roughness: 1 }),
      direction.x * 0.88, direction.y * 0.72, direction.z * 0.88);
    cratere.scale.set(1, 0.4, 1);
    cratere.lookAt(0, 0, 0);
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3;
    ajouter(g, bille(0.05, 10), neon(0xffb15e, 0.8),
      Math.cos(a) * 0.82, Math.sin(a * 1.7) * 0.5, Math.sin(a) * 0.82);
  }

  // La base d'extraction, posée sur le dessus
  const base = new THREE.Group();
  base.position.set(0.1, 0.72, 0.1);
  g.add(base);
  ajouter(base, cylindre(0.3, 0.34, 0.1, 18), mat(0xb9c2cf, { metalness: 0.7, roughness: 0.4 }));
  ajouter(base, cylindre(0.2, 0.22, 0.26, 16), mat(0xd8dde6, { metalness: 0.6, roughness: 0.35 }), 0, 0.18, 0);
  ajouter(base, new THREE.TorusGeometry(0.21, 0.02, 8, 22), mat(0x39414f, { metalness: 0.8, roughness: 0.4 }), 0, 0.3, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ajouter(base, boite(0.045, 0.05, 0.012), neon(0x8fd4ff, 2), Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2).rotation.y = -a;
  }
  panneauSolaire(base, 0.55, 0.35, 0.55, 0.22, 0).rotation.z = 0.3;
  panneauSolaire(base, 0.55, 0.35, -0.55, 0.22, 0).rotation.z = -0.3;

  // La foreuse, qui descend dans la roche
  const foreuse = new THREE.Group();
  foreuse.position.set(0.42, 0.02, -0.3);
  base.add(foreuse);
  ajouter(foreuse, boite(0.5, 0.045, 0.045), mat(0x8a94a6, { metalness: 0.8, roughness: 0.35 }), -0.2, 0.08, 0);
  const meche = ajouter(foreuse, new THREE.ConeGeometry(0.06, 0.3, 10), mat(0x9aa6b8, { metalness: 0.9, roughness: 0.25 }));
  meche.rotation.x = Math.PI;

  // La poussière soulevée par le forage
  const poussieres = [];
  for (let i = 0; i < 8; i++) {
    const p = ajouter(foreuse, bille(0.035, 8), neon(0xffb15e, 1.2), 0, -0.15, 0);
    p.material.transparent = true;
    p.userData.decalage = i / 8;
    p.userData.angle = i * 0.9;
    poussieres.push(p);
  }

  // Deux robots qui tournent autour de l'astéroïde
  const robots = [];
  for (let i = 0; i < 2; i++) {
    const robot = new THREE.Group();
    ajouter(robot, boite(0.13, 0.09, 0.17), mat(0xc5ccd8, { metalness: 0.7, roughness: 0.4 }));
    ajouter(robot, boite(0.05, 0.05, 0.02), neon(0x8fd4ff, 2), 0, 0, 0.09);
    [-1, 1].forEach(function (cote) {
      ajouter(robot, boite(0.02, 0.02, 0.1), mat(0x6a7788), cote * 0.08, 0, -0.04).rotation.x = 0.4;
    });
    robot.userData.decalage = i * Math.PI;
    g.add(robot);
    robots.push(robot);
  }

  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.5 + f * 1.6);

    // L'astéroïde tourne doucement, comme une roche à la dérive
    roche.rotation.y = t * 0.08;
    g.rotation.z = Math.sin(t * 0.3) * 0.03;

    meche.rotation.y += 0.3 + f * 0.9;
    foreuse.position.y = 0.02 - Math.abs(Math.sin(horloge)) * 0.1;

    poussieres.forEach(function (p) {
      const avance = (horloge * 0.5 + p.userData.decalage) % 1;
      const rayon = avance * 0.3;
      p.position.set(Math.cos(p.userData.angle) * rayon, -0.15 - avance * 0.1, Math.sin(p.userData.angle) * rayon);
      p.material.opacity = (0.8 - avance * 0.8) * (0.4 + f * 0.6);
      p.scale.setScalar(1 - avance * 0.4);
    });

    robots.forEach(function (r, i) {
      const a = horloge * 0.6 + r.userData.decalage;
      r.position.set(Math.cos(a) * 1.35, 0.3 + Math.sin(a * 2) * 0.25, Math.sin(a) * 1.35);
      r.lookAt(0, 0, 0);
    });
  };
  return g;
}


/* ---------------------------------------------------------------------
   7. La mise en place des maquettes
   --------------------------------------------------------------------- */

// Pour ajouter une maquette : une entrée ici + une entrée dans $objets (principal.php)
const EXPOSITION = [
  { cle: 'spatial',   fabrique: creerCapsuleSpatiale,        x:  0.1, y: 1.00, z:  1.3, ry:  0.00, echelle: 0.55 },
  { cle: 'hotel',     fabrique: creerHotelSpatial,           x: -3.5, y: 1.75, z: -1.9, ry:  0.55, echelle: 0.62 },
  { cle: 'vaisseau',  fabrique: creerVaisseauInterstellaire, x:  0.1, y: 2.25, z: -1.8, ry: -0.40, echelle: 0.72 },
  { cle: 'ascenseur', fabrique: creerAscenseurSpatial,       x:  3.4, y: 1.85, z: -1.9, ry: -0.45, echelle: 0.72 },
  { cle: 'ville',     fabrique: creerVilleSpatiale,          x: -2.7, y: 1.40, z:  3.1, ry:  0.00, echelle: 0.42 },
  { cle: 'centrale',  fabrique: creerCentraleSolaire,        x:  2.9, y: 1.75, z:  3.1, ry:  0.00, echelle: 0.42 },
  { cle: 'mine',      fabrique: creerMineAsteroide,          x: -1.1, y: 1.05, z:  3.8, ry:  0.30, echelle: 0.40 }
];

const OBJETS3D = {};      // la clé d'une maquette vers son groupe 3D
const ANIMES = [];        // les groupes qui ont une animation

EXPOSITION.forEach(function (e) {
  const g = e.fabrique();
  g.position.set(e.x, e.y, e.z);
  g.rotation.y = e.ry;
  g.scale.setScalar(e.echelle);

  // On retient la position de départ : les animations s'en servent comme repère
  g.userData.cle = e.cle;
  g.userData.xBase = e.x;
  g.userData.yBase = e.y;
  g.userData.ryBase = e.ry;
  g.userData.echelleBase = e.echelle;
  g.userData.force = 0;

  // Chaque maquette a ses propres matériaux, sinon allumer l'une allumerait les autres
  g.traverse(function (o) {
    if (o.isMesh) {
      o.material = o.material.clone();
      o.userData.cle = e.cle;
    }
  });

  scene.add(g);
  OBJETS3D[e.cle] = g;
  if (g.userData.animer) ANIMES.push(g);
});

// Un projecteur braqué sur chaque maquette
EXPOSITION.forEach(function (e) {
  const spot = new THREE.SpotLight(0xdce9ff, 16, 12, 0.55, 0.8);
  spot.position.set(e.x, HAUTEUR - 0.2, e.z + 1.2);
  spot.target.position.set(e.x, e.y, e.z);
  scene.add(spot, spot.target);
});

// Les socles, sous chaque maquette
socle(-3.5, -1.9, 1.10, 0.75);
socle(0.1, -1.8, 1.05, 0.65);
socle(3.4, -1.9, 0.65, 0.75);
socle(-2.7, 3.1, 0.90, 0.70);
socle(2.9, 3.1, 0.95, 0.70);
socle(0.1, 1.3, 0.55, 0.80);
socle(-1.1, 3.8, 0.60, 0.65);

// Les ombres : tout projette et reçoit, sauf les éléments purement lumineux
scene.traverse(function (o) {
  if (o.isMesh && !o.material.isMeshBasicMaterial) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
});
[terre, atmosphere, vitre, voute, etoiles, lueurSoleil].forEach(function (o) {
  o.castShadow = false;
  o.receiveShadow = false;
});
sol.castShadow = false;
sol.receiveShadow = true;


/* ---------------------------------------------------------------------
   8. Le survol et le clic
   Un rayon part de la caméra, passe par le curseur, et on regarde
   quelle boîte de clic il touche en premier.
   --------------------------------------------------------------------- */

const rayon = new THREE.Raycaster();
const curseur = new THREE.Vector2();
const toile = renderer.domElement;
const bulle = $('bulle');

// Le rayon est lancé sur les véhicules eux-mêmes, pas sur une boîte autour
// d'eux : il faut viser vraiment l'objet pour l'allumer, et un objet placé
// devant n'attrape plus le survol de ceux qui sont derrière.
const cibles = EXPOSITION.map(function (e) { return OBJETS3D[e.cle]; });

function objetSousCurseur(e) {
  const r = toile.getBoundingClientRect();
  curseur.set(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1
  );
  rayon.setFromCamera(curseur, camera);
  // true = on cherche aussi dans les pièces rangées à l'intérieur des groupes
  const touche = rayon.intersectObjects(cibles, true)[0];
  return touche ? touche.object.userData.cle : null;
}

// Le halo : on n'allume que les matériaux qui n'étaient pas déjà lumineux,
// sinon on écraserait les bandes LED animées par les véhicules.
function halo(cle, allume) {
  const g = OBJETS3D[cle];
  if (!g || !!g.userData.allume === allume) return;
  g.userData.allume = allume;
  g.traverse(function (o) {
    if (!o.isMesh || !o.material.emissive) return;
    const d = o.material.userData;
    if (d.origine === undefined) d.origine = o.material.emissive.getHex();
    if (d.origine !== 0) return;                       // déjà lumineux : on n'y touche pas
    o.material.emissive.setHex(allume ? 0x3aa8d8 : 0x000000);
    o.material.emissiveIntensity = allume ? 0.55 : 1;
  });
}

let survol = null;

function changerSurvol(cle) {
  if (cle === survol) return;
  if (survol) halo(survol, false);
  survol = cle;
  if (survol) halo(survol, true);
  toile.style.cursor = survol ? 'pointer' : 'default';
}

toile.addEventListener('pointermove', function (e) {
  const cle = objetSousCurseur(e);
  changerSurvol(cle);
  if (cle) {
    bulle.textContent = DONNEES[cle].nom;
    bulle.style.display = 'block';
    bulle.style.left = (e.clientX + 14) + 'px';
    bulle.style.top = (e.clientY + 14) + 'px';
  } else {
    bulle.style.display = 'none';
  }
});

toile.addEventListener('pointerleave', function () {
  bulle.style.display = 'none';
  changerSurvol(null);
});

// On ouvre la fiche au relâchement du clic, et seulement si la souris n'a pas glissé
let depart = null;
toile.addEventListener('pointerdown', function (e) { depart = [e.clientX, e.clientY]; });
toile.addEventListener('pointerup', function (e) {
  if (!depart) return;
  if (Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) > 5) return;
  const cle = objetSousCurseur(e);
  if (cle) ouvrirFiche(cle);
});

// Survoler un nom dans le menu allume aussi l'objet dans la salle
onSurvolMenu = function (cle, actif) {
  if (!OBJETS3D[cle]) return;
  halo(cle, actif);
  OBJETS3D[cle].userData.survolMenu = actif;
};


/* ---------------------------------------------------------------------
   9. Le déplacement de la caméra
   Quand on ouvre une fiche, la caméra se rapproche de l'objet ;
   quand on ferme, elle revient à sa place de départ.
   --------------------------------------------------------------------- */

let vol = null;       // le déplacement en cours
let placeDepart = null;

function allerVers(position, cible) {
  vol = {
    p0: camera.position.clone(),
    c0: controls.target.clone(),
    p1: position,
    c1: cible,
    debut: performance.now()
  };
}

onOuvrir = function (cle) {
  const g = OBJETS3D[cle];
  if (!g) return;
  if (!placeDepart) placeDepart = { position: camera.position.clone(), cible: controls.target.clone() };
  const b = new THREE.Box3().setFromObject(g);
  const centre = b.getCenter(new THREE.Vector3());
  const taille = b.getSize(new THREE.Vector3());
  const recul = Math.max(taille.x, taille.y, taille.z * 0.8) * 1.6 + 1.1;
  allerVers(
    new THREE.Vector3(centre.x, centre.y + 0.25, centre.z + recul),
    new THREE.Vector3(centre.x, centre.y, centre.z)
  );
};

onFermer = function () {
  if (placeDepart) {
    allerVers(placeDepart.position, placeDepart.cible);
    placeDepart = null;
  }
};


/* ---------------------------------------------------------------------
   10. La boucle de rendu
   --------------------------------------------------------------------- */

function redimensionner() {
  const l = support.clientWidth;
  const h = support.clientHeight;
  renderer.setSize(l, h);
  camera.aspect = l / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(redimensionner).observe(support);
redimensionner();

const horloge = new THREE.Clock();

renderer.setAnimationLoop(function () {
  const t = horloge.getElapsedTime();

  // Les animations des véhicules
  ANIMES.forEach(function (g) {
    // La force monte vers 1 quand l'objet est visé, et redescend doucement sinon
    const vise = (g.userData.cle === survol) || g.userData.survolMenu || (g.userData.cle === cleCourante);
    const but = vise ? 1 : 0;
    g.userData.force += (but - g.userData.force) * 0.08;
    g.userData.animer(t, g.userData.force);
  });

  // Les animations du décor
  decorsAnimes.forEach(function (f) { f(t); });

  // Le déplacement de la caméra, avec un démarrage et un arrêt en douceur
  if (vol) {
    const k = Math.min(1, (performance.now() - vol.debut) / 900);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(vol.p0, vol.p1, e);
    controls.target.lerpVectors(vol.c0, vol.c1, e);
    if (k >= 1) vol = null;
  }

  controls.update();
  renderer.render(scene, camera);
});

} catch (erreur) {
  console.error(erreur);
  $('scene3d').innerHTML =
    '<p style="padding:40px;color:#eef3f8">La 3D n\'est pas disponible sur ce navigateur. ' +
    'Ouvrez le menu « Objets » sur la gauche pour lire les fiches.</p>';
}
