/* =====================================================================
   SALLE DES ŒUVRES D'ART — la scène 3D
   Plan du fichier :
     1. Les outils (matériaux, formes, textures)
     2. Le menu et la fenêtre d'info (fonctionnent même sans 3D)
     3. Le rendu, la caméra, les lumières
     4. La salle : sol, murs, verrière zénithale
     5. Le décor, qui n'est pas cliquable
     6. Les véhicules exposés, un par fonction
     7. La mise en place des véhicules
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
renderer.toneMappingExposure = 1.0;
support.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15151a);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 60);
camera.position.set(0, 2.0, 7.2);

// OrbitControls sert seulement à viser un point : la vue reste fixe
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.35, -0.9);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;
controls.enableRotate = false;
controls.enabled = false;

// Une galerie est bien éclairée : la lumière générale est beaucoup plus
// forte que dans la salle des transports.
scene.add(new THREE.HemisphereLight(0xfdfaf4, 0x6d6557, 1.0));

// La lumière du jour qui tombe de la verrière du plafond
const jour = new THREE.DirectionalLight(0xfff6e6, 1.1);
jour.position.set(2.5, 7, 3);
jour.castShadow = true;
jour.shadow.mapSize.set(2048, 2048);
Object.assign(jour.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 22 });
jour.shadow.bias = -0.0004;
scene.add(jour);

// Un léger contre-jour, pour détacher les œuvres du mur du fond
const contre = new THREE.DirectionalLight(0xdfe6f5, 0.35);
contre.position.set(-4, 3, -5);
scene.add(contre);


/* ---------------------------------------------------------------------
   4. La salle : sol, murs, verrière zénithale
   --------------------------------------------------------------------- */

const LARGEUR = 11;     // largeur de la salle
const PROFONDEUR = 12;  // profondeur de la salle
const HAUTEUR = 4.4;    // hauteur sous plafond

// Un parquet clair, dessiné lame par lame
const texSol = dessinerTexture(512, 512, function (g, w, h) {
  g.fillStyle = '#c9b899';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) {
    for (let x = -1; x < 5; x++) {
      const decalage = (y % 2) * 64;
      const teinte = 165 + ((x * 31 + y * 17) % 30);
      g.fillStyle = 'rgb(' + teinte + ',' + Math.round(teinte * 0.87) + ',' + Math.round(teinte * 0.66) + ')';
      g.fillRect(x * 128 + decalage + 1, y * 64 + 1, 126, 62);
    }
  }
  g.strokeStyle = 'rgba(90,70,45,.25)';
  g.lineWidth = 1.5;
  for (let y = 0; y <= 8; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(w, y * 64); g.stroke(); }
}, [3, 3]);

const sol = new THREE.Mesh(
  new THREE.PlaneGeometry(LARGEUR, PROFONDEUR),
  mat(0xffffff, { map: texSol, roughness: 0.45, metalness: 0.05 })
);
sol.rotation.x = -Math.PI / 2;
sol.position.set(0, 0, 3);
scene.add(sol);

// Les murs, blanc cassé, avec plinthe et cimaise
const matMur = mat(0xeae5db, { roughness: 0.95 });

const murFond = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, HAUTEUR), matMur);
murFond.position.set(0, HAUTEUR / 2, -3);
const murGauche = new THREE.Mesh(new THREE.PlaneGeometry(PROFONDEUR, HAUTEUR), matMur);
murGauche.rotation.y = Math.PI / 2;
murGauche.position.set(-LARGEUR / 2, HAUTEUR / 2, 3);
const murDroit = new THREE.Mesh(new THREE.PlaneGeometry(PROFONDEUR, HAUTEUR), matMur);
murDroit.rotation.y = -Math.PI / 2;
murDroit.position.set(LARGEUR / 2, HAUTEUR / 2, 3);
scene.add(murFond, murGauche, murDroit);

const matPlinthe = mat(0x3b3630, { roughness: 0.7 });
ajouter(scene, boite(LARGEUR, 0.16, 0.04), matPlinthe, 0, 0.08, -2.97);
[-1, 1].forEach(function (cote) {
  ajouter(scene, boite(0.04, 0.16, PROFONDEUR), matPlinthe, cote * (LARGEUR / 2 - 0.02), 0.08, 3);
});

// Le plafond et sa verrière : une grille de panneaux lumineux
const plafond = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, PROFONDEUR), mat(0xd9d4ca, { roughness: 1 }));
plafond.rotation.x = Math.PI / 2;
plafond.position.set(0, HAUTEUR, 3);
scene.add(plafond);

const matVitre = neon(0xfff8ea, 1.3);
for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 3; j++) {
    const v = ajouter(scene, new THREE.PlaneGeometry(1.7, 1.7), matVitre,
      -2.7 + j * 2.7, HAUTEUR - 0.02, -1.6 + i * 2.4);
    v.rotation.x = Math.PI / 2;
  }
}
// Les meneaux métalliques de la verrière
const matMeneau = mat(0xc2bcb1, { roughness: 0.7 });
for (let j = 0; j < 4; j++) {
  ajouter(scene, boite(0.07, 0.1, 10), matMeneau, -4.05 + j * 2.7, HAUTEUR - 0.07, 2);
}
for (let i = 0; i < 5; i++) {
  ajouter(scene, boite(9, 0.1, 0.07), matMeneau, 0, HAUTEUR - 0.07, -2.8 + i * 2.4);
}

// Le rail de spots, sous le plafond
[-2.8, 2.8].forEach(function (x) {
  ajouter(scene, boite(0.05, 0.05, 9), mat(0x6b655c, { roughness: 0.6 }), x, HAUTEUR - 0.45, 2);
});


/* ---------------------------------------------------------------------
   5. Le décor, qui n'est pas cliquable
   --------------------------------------------------------------------- */

const decorsAnimes = [];

// Le nom de la salle, peint sur le mur du fond
const texTitre = dessinerTexture(512, 110, function (g) {
  g.font = '300 44px Georgia, serif';
  g.textBaseline = 'middle';
  g.fillStyle = '#2c2822';
  g.fillText("ŒUVRES D'ART", 10, 40);
  g.font = '300 22px Georgia, serif';
  g.fillStyle = '#8a7338';
  g.fillText('2 0 0 6   —   2 0 4 6', 12, 82);
});
ajouter(scene, new THREE.PlaneGeometry(2.6, 0.56),
  new THREE.MeshBasicMaterial({ map: texTitre, transparent: true, toneMapped: false }), -3.3, 2.5, -2.96);

// Un socle de musée, avec son cartel incliné
function socle(x, z, hauteur, titre) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  ajouter(g, boite(1.0, hauteur, 1.0), mat(0xf2efe8, { roughness: 0.8 }), 0, hauteur / 2, 0);
  ajouter(g, boite(1.06, 0.03, 1.06), mat(0xe2ded5, { roughness: 0.8 }), 0, hauteur, 0);
  ajouter(g, boite(1.02, 0.05, 1.02), mat(0xd6d1c6, { roughness: 0.8 }), 0, 0.025, 0);

  const texCartel = dessinerTexture(256, 96, function (c, w, h) {
    c.fillStyle = '#f7f5f0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8a24a';
    c.fillRect(0, 0, w, 4);
    c.fillStyle = '#2c2822';
    c.font = 'bold 17px Georgia, serif';
    c.fillText(titre, 12, 36);
    c.fillStyle = '#7a7368';
    c.font = '14px Georgia, serif';
    c.fillText('Collection du musée', 12, 62);
  });
  const cartel = ajouter(g, new THREE.PlaneGeometry(0.42, 0.16),
    new THREE.MeshBasicMaterial({ map: texCartel, toneMapped: false }), 0, hauteur * 0.62, 0.503);
  scene.add(g);
  return cartel;
}

// Des tableaux classiques accrochés aux murs, comme avant la 3D
function tableauMural(cote, z, graine) {
  const cadre = new THREE.Group();
  cadre.position.set(cote * (LARGEUR / 2 - 0.06), 2.1, z);
  cadre.rotation.y = cote * -Math.PI / 2;

  const texToile = dessinerTexture(192, 256, function (c, w, h) {
    const ciel = c.createLinearGradient(0, 0, 0, h);
    ciel.addColorStop(0, graine === 0 ? '#2b3f63' : '#6d5a3c');
    ciel.addColorStop(1, graine === 0 ? '#c9b48a' : '#1f2a22');
    c.fillStyle = ciel;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.5;
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 2 ? 'rgba(240,230,205,.5)' : 'rgba(40,34,26,.5)';
      c.beginPath();
      c.ellipse((i * 53 + graine * 31) % w, (i * 89 + graine * 17) % h, 18 + (i % 4) * 9, 7 + (i % 3) * 5, i, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });

  ajouter(cadre, boite(0.78, 1.0, 0.06), metal(0xc8a24a, 0.4));
  ajouter(cadre, boite(0.66, 0.88, 0.02), mat(0x2a241c), 0, 0, 0.03);
  ajouter(cadre, new THREE.PlaneGeometry(0.62, 0.84),
    new THREE.MeshBasicMaterial({ map: texToile, toneMapped: false }), 0, 0, 0.045);
  scene.add(cadre);
}
tableauMural(1, -0.4, 1);
tableauMural(1, 2.2, 0);

// Le banc de la galerie
const banc = new THREE.Group();
banc.position.set(1.0, 0, 3.8);
ajouter(banc, boite(2.0, 0.1, 0.6), mat(0x4a3f33, { roughness: 0.6 }), 0, 0.42, 0);
[-0.85, 0.85].forEach(function (dx) {
  ajouter(banc, boite(0.1, 0.42, 0.5), mat(0x2f2823, { roughness: 0.7 }), dx, 0.21, 0);
});
scene.add(banc);

// Les poteaux et le cordon de velours devant les œuvres fragiles
function cordon(x1, z1, x2, z2) {
  [[x1, z1], [x2, z2]].forEach(function (p) {
    ajouter(scene, cylindre(0.12, 0.14, 0.03, 20), metal(0xc8a24a, 0.35), p[0], 0.015, p[1]);
    ajouter(scene, cylindre(0.025, 0.025, 0.85, 14), metal(0xc8a24a, 0.35), p[0], 0.43, p[1]);
    ajouter(scene, bille(0.05, 14), metal(0xc8a24a, 0.3), p[0], 0.88, p[1]);
  });
  const longueur = Math.hypot(x2 - x1, z2 - z1);
  const c = ajouter(scene, cylindre(0.022, 0.022, longueur, 10), mat(0x7a1f2b, { roughness: 0.9 }),
    (x1 + x2) / 2, 0.78, (z1 + z2) / 2);
  c.rotation.z = Math.PI / 2;
  c.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
}
cordon(-1.9, 0.75, -0.5, 0.75);
cordon(0.5, 0.75, 1.9, 0.75);

// Le bassin de la fleur lumineuse : il fait partie du décor,
// seule la fleur est cliquable.
const BASSIN = { x: 0, z: -1.1, r: 1.75 };

const rebord = ajouter(scene, new THREE.TorusGeometry(BASSIN.r, 0.08, 12, 56), mat(0xe8e4da, { roughness: 0.7 }), BASSIN.x, 0.08, BASSIN.z);
rebord.rotation.x = Math.PI / 2;

const fondBassin = ajouter(scene, new THREE.CircleGeometry(BASSIN.r, 48), mat(0x0b1620, { roughness: 1 }), BASSIN.x, 0.01, BASSIN.z);
fondBassin.rotation.x = -Math.PI / 2;

const eau = ajouter(scene, new THREE.CircleGeometry(BASSIN.r - 0.03, 48),
  new THREE.MeshPhysicalMaterial({
    color: 0x113b52, transparent: true, opacity: 0.75,
    roughness: 0.04, metalness: 0.3, emissive: 0x0a2e46, emissiveIntensity: 0.7
  }), BASSIN.x, 0.13, BASSIN.z);
eau.rotation.x = -Math.PI / 2;

const lumiereEau = new THREE.PointLight(0xff7ac8, 10, 5);
lumiereEau.position.set(BASSIN.x, 0.5, BASSIN.z);
scene.add(lumiereEau);

// Les ondes qui s'écartent sous la fleur
const ondes = [];
for (let i = 0; i < 3; i++) {
  const o = ajouter(scene, new THREE.RingGeometry(0.2, 0.235, 44), neon(0x9ff0ff, 1.4), BASSIN.x, 0.14, BASSIN.z);
  o.rotation.x = -Math.PI / 2;
  o.material.transparent = true;
  o.userData.decalage = i / 3;
  ondes.push(o);
}
decorsAnimes.push(function (t) {
  ondes.forEach(function (o) {
    const avance = (t * 0.3 + o.userData.decalage) % 1;
    const taille = 1 + avance * (BASSIN.r - 0.3) / 0.235;
    o.scale.set(taille, taille, 1);
    o.material.opacity = 0.5 * (1 - avance);
  });
  eau.position.y = 0.13 + Math.sin(t * 1.1) * 0.008;
});

// Une plante, dans un coin
const plante = new THREE.Group();
plante.position.set(4.6, 0, -2.2);
ajouter(plante, cylindre(0.26, 0.2, 0.5), mat(0xb5a894, { roughness: 0.9 }), 0, 0.25, 0);
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const feuille = ajouter(plante, new THREE.ConeGeometry(0.06, 0.9, 6), mat(0x3a7a4b, { roughness: 0.8 }),
    Math.cos(a) * 0.12, 0.9, Math.sin(a) * 0.12);
  feuille.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
}
scene.add(plante);


/* ---------------------------------------------------------------------
   6. Les œuvres exposées
   Chaque fonction fabrique une œuvre et lui donne son animation,
   rangée dans groupe.userData.animer(temps, force).
   « force » vaut 0 quand la souris est ailleurs et monte vers 1 quand
   elle est sur l'œuvre : c'est ce qui amplifie l'animation au survol.
   --------------------------------------------------------------------- */

// --- La Boule Galactique ---
function creerBouleGalactique() {
  const g = new THREE.Group();

  // Le noyau, très lumineux
  const noyau = ajouter(g, bille(0.14, 20), neon(0xfff0c0, 3));

  // Le globe sombre : c'est lui qu'on vise avec la souris, et il sert de ciel
  // nocturne pour que les étoiles ressortent dans une galerie éclairée.
  const halo = ajouter(g, bille(0.98, 28), new THREE.MeshPhysicalMaterial({
    color: 0x0a1030, transparent: true, opacity: 0.62,
    roughness: 0.08, metalness: 0.1, clearcoat: 1,
    emissive: 0x141c45, emissiveIntensity: 0.8
  }));
  halo.material.depthWrite = false;
  halo.renderOrder = 1;

  // Les étoiles : un nuage de points rangés en trois bras de spirale
  const positions = [];
  const couleurs = [];
  const teinte = new THREE.Color();
  for (let i = 0; i < 2400; i++) {
    const bras = i % 3;
    const distance = Math.pow(Math.random(), 0.6) * 0.92;
    const angle = distance * 6 + bras * (Math.PI * 2 / 3) + (Math.random() - 0.5) * 0.6;
    const epaisseur = (Math.random() - 0.5) * 0.16 * (1 - distance * 0.6);
    positions.push(Math.cos(angle) * distance, epaisseur, Math.sin(angle) * distance);
    teinte.setHSL(0.55 + Math.random() * 0.14, 0.75, 0.55 + Math.random() * 0.4);
    couleurs.push(teinte.r, teinte.g, teinte.b);
  }
  const nuage = new THREE.BufferGeometry();
  nuage.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  nuage.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));
  const etoiles = new THREE.Points(nuage, new THREE.PointsMaterial({
    size: 0.032, vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  etoiles.renderOrder = 2;
  // On ne vise pas les étoiles une par une : c'est la sphère qu'on survole
  etoiles.raycast = function () {};

  // Le disque de la galaxie est incliné, sinon on le verrait par la tranche
  const disque = new THREE.Group();
  disque.rotation.x = -0.95;
  disque.rotation.z = 0.2;
  disque.add(etoiles);
  g.add(disque);

  // L'anneau doré qui tient l'œuvre
  const anneau = ajouter(disque, new THREE.TorusGeometry(1.05, 0.012, 10, 64), neon(0xc8a24a, 1.0));
  anneau.rotation.x = Math.PI / 2;

  g.userData.animer = function (t, f) {
    etoiles.rotation.y = t * 0.11;
    // Au survol la galaxie enfle : c'est le propos de l'œuvre,
    // la taille dépend seulement d'où on la regarde.
    g.scale.setScalar(g.userData.echelleBase * (1 + f * 0.4));
    g.position.y = g.userData.yBase + Math.sin(t * 0.7) * 0.03;
    noyau.material.emissiveIntensity = 2.6 + Math.sin(t * 1.5) * 0.5 + f * 2;
    halo.material.opacity = 0.62 - f * 0.12;
  };
  return g;
}

// --- La fleur lumineuse ---
function creerFleurLumineuse() {
  const g = new THREE.Group();

  // Le cœur de la fleur et ses étamines
  const coeur = ajouter(g, bille(0.2, 24), neon(0xfff2a8, 3), 0, 0.46, 0);
  const etamines = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tige = ajouter(g, cylindre(0.012, 0.012, 0.26, 6), neon(0xffd06b, 2),
      Math.cos(a) * 0.1, 0.62, Math.sin(a) * 0.1);
    tige.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    etamines.push(ajouter(g, bille(0.028, 10), neon(0xff8ad0, 3),
      Math.cos(a) * 0.21, 0.74, Math.sin(a) * 0.21));
  }

  // Trois couronnes de pétales, du plus dressé au plus retombant.
  // Chaque pétale est rangé dans une articulation : on fait bouger
  // l'articulation, et le pétale suit, comme une fleur dans l'eau.
  const petales = [];
  const COURONNES = [
    { nombre: 7,  longueur: 0.85, largeur: 0.28, hauteur: 0.42, inclinaison: -0.55, couleur: 0xff3d8b },
    { nombre: 9,  longueur: 1.15, largeur: 0.32, hauteur: 0.30, inclinaison: -0.18, couleur: 0xa94dff },
    { nombre: 11, longueur: 1.45, largeur: 0.34, hauteur: 0.18, inclinaison:  0.18, couleur: 0x35dfff }
  ];

  COURONNES.forEach(function (couronne, c) {
    for (let i = 0; i < couronne.nombre; i++) {
      const bras = new THREE.Group();
      bras.rotation.y = (i / couronne.nombre) * Math.PI * 2 + c * 0.4;
      g.add(bras);

      const articulation = new THREE.Group();
      articulation.position.set(0, couronne.hauteur, 0);
      articulation.rotation.x = couronne.inclinaison;
      bras.add(articulation);

      const matiere = new THREE.MeshStandardMaterial({
        color: couronne.couleur,
        emissive: couronne.couleur,
        emissiveIntensity: 1.05,
        roughness: 0.35,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      });

      const petale = ajouter(articulation, bille(1, 20), matiere, 0, 0, couronne.longueur / 2);
      petale.scale.set(couronne.largeur / 2, 0.03, couronne.longueur / 2);

      // La nervure, plus claire, au milieu du pétale
      ajouter(articulation, boite(0.012, 0.012, couronne.longueur * 0.9),
        neon(0xffffff, 2), 0, 0.012, couronne.longueur / 2);

      articulation.userData.repos = couronne.inclinaison;
      articulation.userData.phase = i * 0.55 + c * 1.1;
      articulation.userData.matiere = matiere;
      petales.push(articulation);
    }
  });

  // Quelques boutons flottants autour de la fleur
  const boutons = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.6;
    const distance = 1.65 + (i % 2) * 0.25;
    const bouton = new THREE.Group();
    bouton.position.set(Math.cos(a) * distance, 0.1, Math.sin(a) * distance);
    ajouter(bouton, bille(0.12, 16), neon(0xff6fb5, 1.6));
    for (let j = 0; j < 5; j++) {
      const b = (j / 5) * Math.PI * 2;
      const p = ajouter(bouton, bille(1, 12), neon(0x7fe6ff, 1.4),
        Math.cos(b) * 0.1, 0.02, Math.sin(b) * 0.1);
      p.scale.set(0.06, 0.02, 0.13);
      p.rotation.y = -b;
    }
    bouton.userData.phase = i * 1.2;
    bouton.userData.yBase = 0.1;
    g.add(bouton);
    boutons.push(bouton);
  }

  // On compte le temps nous-mêmes. Si on multipliait directement le temps
  // par une vitesse qui change au survol, l'animation sauterait au moment
  // où la souris arrive sur l'œuvre, puis au moment où elle la quitte.
  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.7 + f * 0.5);

    petales.forEach(function (art) {
      const houle = Math.sin(horloge + art.userData.phase);
      // Au survol, la fleur s'ouvre : les pétales se relèvent
      art.rotation.x = art.userData.repos + houle * 0.1 - f * 0.22;
      art.rotation.z = Math.sin(horloge * 0.7 + art.userData.phase) * 0.06;
      art.userData.matiere.emissiveIntensity = 1.05 + houle * 0.25 + f * 1.3;
    });

    boutons.forEach(function (b) {
      b.position.y = b.userData.yBase + Math.sin(horloge * 1.3 + b.userData.phase) * 0.05;
      b.rotation.y = Math.sin(horloge * 0.4 + b.userData.phase) * 0.3;
    });

    coeur.material.emissiveIntensity = 2.0 + Math.sin(horloge * 1.5) * 0.35 + f * 1.6;
    etamines.forEach(function (e, i) {
      e.material.emissiveIntensity = 2.4 + Math.sin(horloge * 2 + i) * 0.6 + f * 1.5;
    });

    g.position.y = g.userData.yBase + Math.sin(horloge * 0.8) * 0.02;
    g.rotation.y = g.userData.ryBase + horloge * 0.04;
  };
  return g;
}

// --- L'œuvre vivante et évolutive ---
function creerOeuvreVivante() {
  const g = new THREE.Group();
  const bulles = [];

  // Une vague de bulles : la forme n'est jamais figée
  for (let i = 0; i < 20; i++) {
    const u = i / 19;
    const couleur = (i % 6 === 0) ? 0xff5f45 : (i % 5 === 0 ? 0x3fd7c0 : 0xf7f4ee);
    const rayon = 0.1 + Math.sin(u * Math.PI) * 0.12 + (i % 3) * 0.015;
    const b = ajouter(g, bille(rayon, 20), mat(couleur, { roughness: 0.4, metalness: 0.05 }),
      (u - 0.5) * 0.95,
      0.28 + Math.sin(u * Math.PI) * 0.42,
      Math.sin(u * 5) * 0.13);
    b.userData.phase = i * 0.42;
    b.userData.yBase = b.position.y;
    bulles.push(b);
  }

  // Le brouillard qui sort de l'œuvre
  const brume = ajouter(g, bille(0.55, 20), new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff, transparent: true, opacity: 0.1, roughness: 0.4
  }), 0, 0.45, 0);
  brume.scale.set(1.5, 0.7, 0.9);

  g.userData.animer = function (t, f) {
    bulles.forEach(function (b) {
      const souffle = Math.sin(t * 1.1 + b.userData.phase);
      b.scale.setScalar(1 + souffle * 0.14 * (1 + f * 2.5));
      b.position.y = b.userData.yBase + souffle * 0.05 * (1 + f * 2);
    });
    brume.material.opacity = 0.1 + Math.sin(t * 0.8) * 0.03 + f * 0.12;
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.25) * 0.12;
  };
  return g;
}

// --- La main animée par l'intelligence artificielle ---
function creerMainIA() {
  const g = new THREE.Group();
  const blanc = mat(0xf1efe9, { metalness: 0.25, roughness: 0.4 });
  const sombre = mat(0x59616b, { metalness: 0.7, roughness: 0.4 });

  // La main est construite à plat, doigts vers l'avant, puis redressée
  const main = new THREE.Group();
  main.rotation.x = -Math.PI / 2;
  g.add(main);

  ajouter(main, boite(0.46, 0.13, 0.44), blanc, 0, 0, 0);            // la paume
  ajouter(main, boite(0.38, 0.03, 0.3), sombre, 0, -0.07, -0.02);    // la plaque du dos
  ajouter(main, cylindre(0.11, 0.13, 0.34, 16), sombre, 0, 0, -0.36); // le poignet
  ajouter(main, new THREE.TorusGeometry(0.12, 0.02, 10, 24), blanc, 0, 0, -0.22).rotation.y = Math.PI / 2;

  // Un doigt = trois phalanges emboîtées, pour que la flexion se propage
  const articulations = [];
  function creerDoigt(x, longueurs, ecart) {
    let parent = main;
    let depart = 0.21;
    longueurs.forEach(function (L, i) {
      const art = new THREE.Group();
      art.position.set(i === 0 ? x : 0, 0, depart);
      parent.add(art);
      ajouter(art, boite(0.085, 0.085, L), blanc, 0, 0, L / 2);
      ajouter(art, cylindre(0.046, 0.046, 0.1, 12), sombre, 0, 0, 0).rotation.z = Math.PI / 2;
      art.userData.phase = ecart + i * 0.5;
      art.userData.amplitude = 0.16 + i * 0.1;
      articulations.push(art);
      parent = art;
      depart = L;
    });
  }
  creerDoigt(-0.165, [0.2, 0.15, 0.11], 0.0);
  creerDoigt(-0.055, [0.22, 0.17, 0.12], 0.4);
  creerDoigt(0.055, [0.21, 0.16, 0.12], 0.8);
  creerDoigt(0.165, [0.18, 0.13, 0.1], 1.2);

  // Le pouce, posé sur le côté
  const pouce = new THREE.Group();
  pouce.position.set(-0.24, 0, -0.1);
  pouce.rotation.y = 0.9;
  main.add(pouce);
  ajouter(pouce, boite(0.09, 0.09, 0.19), blanc, 0, 0, 0.1);
  ajouter(pouce, boite(0.08, 0.08, 0.14), blanc, 0, 0, 0.26);
  articulations.push(pouce);
  pouce.userData.phase = 1.6;
  pouce.userData.amplitude = 0.18;
  pouce.userData.rotationY = 0.9;

  // Le trait de lumière que la main dessine dans le vide
  const trait = ajouter(g, cylindre(0.008, 0.008, 1.3, 8), neon(0x7b5cff, 2.5), 0.1, 0.82, 0.15);
  trait.rotation.z = Math.PI / 2;
  trait.rotation.y = 0.25;

  // Même précaution que pour la fleur : on accumule le temps au lieu de le
  // multiplier par une vitesse qui change. Sinon, au moment où la souris
  // arrive sur la main, le sinus repart d'un autre endroit et les doigts
  // sautent d'un coup ; pareil quand la souris s'en va.
  let horloge = 0;
  let precedent = null;

  g.userData.animer = function (t, f) {
    if (precedent === null) precedent = t;
    const ecart = Math.min(t - precedent, 0.1);
    precedent = t;
    horloge += ecart * (0.8 + f * 1.4);

    articulations.forEach(function (art) {
      const flexion = (Math.sin(horloge + art.userData.phase) + 1) / 2;
      art.rotation.x = flexion * art.userData.amplitude * (1 + f * 0.6);
      if (art.userData.rotationY !== undefined) art.rotation.y = art.userData.rotationY;
    });
    // La main suit lentement le visiteur du regard
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.4) * 0.2 + f * 0.3;
    trait.material.emissiveIntensity = 2 + Math.sin(horloge * 5) * 0.5 + f * 3;
    trait.scale.set(1, 1 + f * 0.3, 1);
  };
  return g;
}

// --- Le tableau holographique ---
function creerTableauHolographique() {
  const g = new THREE.Group();
  const dore = metal(0xc8a24a, 0.4);

  // Le cadre vide : l'image n'est plus dedans, elle en sort
  ajouter(g, boite(2.0, 0.12, 0.1), dore, 0, 0.74, 0);
  ajouter(g, boite(2.0, 0.12, 0.1), dore, 0, -0.74, 0);
  ajouter(g, boite(0.12, 1.6, 0.1), dore, -0.94, 0, 0);
  ajouter(g, boite(0.12, 1.6, 0.1), dore, 0.94, 0, 0);
  ajouter(g, new THREE.PlaneGeometry(1.9, 1.5), mat(0x15131a, { roughness: 0.9 }), 0, 0, -0.03);

  // L'hologramme, rangé à part pour pouvoir tourner tout seul
  const figure = new THREE.Group();
  figure.position.set(0, -0.05, 0.45);
  figure.scale.setScalar(1.35);
  g.add(figure);

  const matiere = new THREE.MeshStandardMaterial({
    color: 0x9f86ff, emissive: 0x7b5cff, emissiveIntensity: 1.6,
    transparent: true, opacity: 0.5, roughness: 0.3, side: THREE.DoubleSide
  });

  ajouter(figure, bille(0.19, 24), matiere, 0, 0.3, 0);                    // la tête
  ajouter(figure, cylindre(0.1, 0.3, 0.55, 20), matiere, 0, -0.1, 0);      // le buste
  [-1, 1].forEach(function (cote) {
    const bras = ajouter(figure, cylindre(0.05, 0.04, 0.42, 12), matiere, cote * 0.26, -0.02, 0);
    bras.rotation.z = cote * 0.55;
  });

  // Les cercles de projection qui montent le long de la figure
  const cercles = [];
  for (let i = 0; i < 3; i++) {
    const c = ajouter(figure, new THREE.TorusGeometry(0.3, 0.008, 8, 40), neon(0xc9b6ff, 2), 0, -0.3, 0);
    c.rotation.x = Math.PI / 2;
    c.material.transparent = true;
    c.userData.decalage = i / 3;
    cercles.push(c);
  }

  // Le projecteur posé au sol devant le cadre
  ajouter(g, cylindre(0.1, 0.14, 0.08, 20), metal(0x4a4640, 0.4), 0, -1.91, 0.9);
  ajouter(g, cylindre(0.05, 0.05, 0.02, 20), neon(0x7b5cff, 3), 0, -1.86, 0.9);

  g.userData.animer = function (t, f) {
    figure.rotation.y = t * 0.5;
    // Au survol, la figure sort davantage du cadre
    figure.position.z = 0.45 + f * 0.4;
    // Le scintillement de l'hologramme
    matiere.opacity = 0.45 + Math.sin(t * 9) * 0.05 + Math.sin(t * 2.3) * 0.04 + f * 0.2;
    matiere.emissiveIntensity = 1.5 + f * 1.2;
    cercles.forEach(function (c) {
      const montee = (t * 0.5 + c.userData.decalage) % 1;
      c.position.y = -0.45 + montee * 1.0;
      c.scale.setScalar(0.6 + Math.sin(montee * Math.PI) * 0.5);
      c.material.opacity = 0.7 * (1 - Math.abs(montee - 0.5) * 1.2);
    });
  };
  return g;
}

// --- La sculpture cinétique de lumière ---
function creerSculptureCinetique() {
  const g = new THREE.Group();

  // La plaque accrochée au plafond
  ajouter(g, boite(1.9, 0.05, 1.3), mat(0x8c867c, { roughness: 0.7 }), 0, 0.05, 0);

  // Les fils lumineux, rangés en grille
  const fils = [];
  const matFil = neon(0xfff0cf, 1.4);
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < 9; j++) {
      const x = (i - 6) * 0.14;
      const z = (j - 4) * 0.14;
      const fil = ajouter(g, cylindre(0.006, 0.006, 0.8, 6), matFil, x, -0.45, z);
      fil.userData.phase = i * 0.45 + j * 0.3;
      fil.castShadow = false;
      fils.push(fil);
    }
  }

  g.userData.animer = function (t, f) {
    fils.forEach(function (fil) {
      // Chaque fil monte et descend avec un léger retard sur son voisin :
      // vu de loin, cela fait une vague.
      fil.position.y = -0.45 + Math.sin(t * 1.1 + fil.userData.phase) * 0.12 * (1 + f * 2.2);
    });
    matFil.emissiveIntensity = 1.4 + Math.sin(t * 1.5) * 0.3 + f * 1.8;
  };
  return g;
}


/* ---------------------------------------------------------------------
   7. La mise en place des œuvres
   --------------------------------------------------------------------- */

// Pour ajouter une œuvre : une entrée ici + une entrée dans $objets (principal.php)
const EXPOSITION = [
  { cle: 'galactique',   fabrique: creerBouleGalactique,       x:  3.0, y: 1.65, z:  2.4, ry:  0.00, echelle: 0.72 },
  { cle: 'fleur',        fabrique: creerFleurLumineuse,        x:  0.0, y: 0.30, z: -1.1, ry:  0.00, echelle: 1.00 },
  { cle: 'vivante',      fabrique: creerOeuvreVivante,         x:  3.3, y: 1.00, z: -1.4, ry: -0.40, echelle: 0.90 },
  { cle: 'mainIA',       fabrique: creerMainIA,                x: -4.2, y: 1.62, z: -1.3, ry:  0.70, echelle: 1.30 },
  { cle: 'hologramme',   fabrique: creerTableauHolographique,  x: -5.36, y: 2.00, z: 0.3, ry: Math.PI / 2, echelle: 1.00 },
  { cle: 'cinetique',    fabrique: creerSculptureCinetique,    x: -1.9, y: 3.35, z:  3.0, ry:  0.00, echelle: 1.00 }
];

const OBJETS3D = {};      // la clé d'une œuvre vers son groupe 3D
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

  // Chaque œuvre a ses propres matériaux, sinon allumer l'une allumerait les autres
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

// Un spot braqué sur chaque œuvre, placé d'après sa position
EXPOSITION.forEach(function (e) {
  const spot = new THREE.SpotLight(0xfff4e4, 18, 12, 0.5, 0.75);
  spot.position.set(e.x, HAUTEUR - 0.4, e.z + 1.0);
  spot.target.position.set(e.x, e.y, e.z);
  scene.add(spot, spot.target);
});

// Les socles des trois œuvres posées au sol, avec leur cartel
socle(3.3, -1.4, 1.0, 'Œuvre vivante');
socle(-4.2, -1.3, 1.0, 'Main animée');

// La boule galactique n'a pas de socle : un cercle de lumière au sol
const cercleSol = ajouter(scene, new THREE.RingGeometry(0.78, 0.84, 48), neon(0xc8a24a, 0.9), 3.0, 0.012, 2.4);
cercleSol.rotation.x = -Math.PI / 2;

// Les tiges qui tiennent la sculpture cinétique au plafond
[-0.7, 0.7].forEach(function (dx) {
  ajouter(scene, cylindre(0.012, 0.012, 1.2, 8), mat(0x7d776d), -1.9 + dx, HAUTEUR - 0.55, 3.0);
});

// Les ombres : tout projette et reçoit, sauf les éléments purement lumineux
scene.traverse(function (o) {
  if (o.isMesh && !o.material.isMeshBasicMaterial) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
});
[sol, murFond, murGauche, murDroit, plafond].forEach(function (s) {
  s.castShadow = false;
  s.receiveShadow = true;
});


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
