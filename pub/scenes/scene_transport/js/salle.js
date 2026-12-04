/* =====================================================================
   SALLE DES TRANSPORTS — la scène 3D
   Plan du fichier :
     1. Les outils (matériaux, formes, textures)
     2. Le menu et la fenêtre d'info (fonctionnent même sans 3D)
     3. Le rendu, la caméra, les lumières
     4. La salle : sol, murs, verrière, plafond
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
renderer.toneMappingExposure = 1.05;
support.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a10);
// Donne des reflets réalistes aux métaux sans avoir à charger d'image
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 60);
camera.position.set(0, 2.05, 7.2);

// On se sert d'OrbitControls uniquement pour viser un point : la vue reste fixe
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.15, -0.9);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;
controls.enableRotate = false;
controls.enabled = false;

// Lumière générale, très faible : la salle est volontairement sombre
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x101820, 0.55));

const principale = new THREE.DirectionalLight(0xdce9ff, 0.55);
principale.position.set(3, 6, 4);
principale.castShadow = true;
principale.shadow.mapSize.set(2048, 2048);
Object.assign(principale.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 20 });
principale.shadow.bias = -0.0004;
scene.add(principale);

// Deux ambiances colorées, pour le côté futuriste
const neonCyan = new THREE.PointLight(0x4fd8ff, 14, 9);
neonCyan.position.set(-3.6, 2.6, -2.4);
scene.add(neonCyan);

const neonBleu = new THREE.PointLight(0x2b6fff, 10, 8);
neonBleu.position.set(3.4, 2.4, -2.4);
scene.add(neonBleu);


/* ---------------------------------------------------------------------
   4. La salle : sol, murs, verrière, plafond
   --------------------------------------------------------------------- */

const LARGEUR = 11;     // largeur de la salle
const PROFONDEUR = 12;  // profondeur de la salle
const HAUTEUR = 3.9;    // hauteur sous plafond

// Un sol sombre et brillant, avec de légères dalles
const texSol = dessinerTexture(256, 256, function (g, w, h) {
  g.fillStyle = '#12161e';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,150,180,.18)';
  g.lineWidth = 2;
  g.strokeRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.015)';
  g.fillRect(6, 6, w - 12, h - 12);
}, [8, 8]);

const sol = new THREE.Mesh(
  new THREE.PlaneGeometry(LARGEUR, PROFONDEUR),
  mat(0xffffff, { map: texSol, roughness: 0.18, metalness: 0.35 })
);
sol.rotation.x = -Math.PI / 2;
sol.position.set(0, 0, 3);
scene.add(sol);

// Les murs, en panneaux clairs
const texMur = dessinerTexture(256, 256, function (g, w, h) {
  g.fillStyle = '#1b2430';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.04)';
  g.fillRect(0, 0, w, 10);
  g.strokeStyle = 'rgba(79,216,255,.12)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, h - 2); g.lineTo(w, h - 2); g.stroke();
}, [6, 1]);

const matMur = mat(0xffffff, { map: texMur, roughness: 0.85 });

const murFond = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, HAUTEUR), matMur);
murFond.position.set(0, HAUTEUR / 2, -3);
const murGauche = new THREE.Mesh(new THREE.PlaneGeometry(PROFONDEUR, HAUTEUR), matMur);
murGauche.rotation.y = Math.PI / 2;
murGauche.position.set(-LARGEUR / 2, HAUTEUR / 2, 3);
const murDroit = new THREE.Mesh(new THREE.PlaneGeometry(PROFONDEUR, HAUTEUR), matMur);
murDroit.rotation.y = -Math.PI / 2;
murDroit.position.set(LARGEUR / 2, HAUTEUR / 2, 3);
scene.add(murFond, murGauche, murDroit);

// Le plafond et ses bandeaux lumineux
const plafond = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, PROFONDEUR), mat(0x0d1119, { roughness: 1 }));
plafond.rotation.x = Math.PI / 2;
plafond.position.set(0, HAUTEUR, 3);
scene.add(plafond);

for (let i = 0; i < 4; i++) {
  ajouter(scene, boite(8.5, 0.05, 0.12), neon(0xbfe9ff, 1.4), 0, HAUTEUR - 0.04, -1.8 + i * 2.1);
}

// La verrière du fond : une ville au crépuscule, dessinée au canvas
const texVille = dessinerTexture(512, 256, function (g, w, h) {
  const ciel = g.createLinearGradient(0, 0, 0, h);
  ciel.addColorStop(0, '#0b1b3a');
  ciel.addColorStop(0.55, '#2a4e7e');
  ciel.addColorStop(1, '#8aa8c8');
  g.fillStyle = ciel;
  g.fillRect(0, 0, w, h);

  // Tours lointaines
  g.fillStyle = '#16233c';
  for (let x = 0; x < w; x += 23) {
    const ht = 60 + ((x * 37) % 90);
    g.fillRect(x, h - ht, 18, ht);
  }
  // Tours proches, avec des fenêtres allumées
  const proches = [[20, 150], [78, 120], [150, 165], [215, 100], [290, 150], [350, 125], [420, 160], [470, 115]];
  g.fillStyle = '#0c1424';
  proches.forEach(function (t) { g.fillRect(t[0], h - t[1], 40, t[1]); });
  g.fillStyle = 'rgba(180,230,255,.75)';
  proches.forEach(function (t) {
    for (let y = h - t[1] + 8; y < h - 6; y += 12) {
      for (let x = t[0] + 5; x < t[0] + 36; x += 10) {
        if ((x + y) % 3) g.fillRect(x, y, 5, 6);
      }
    }
  });
  // Quelques feux de circulation aérienne
  g.fillStyle = '#4fd8ff';
  for (let i = 0; i < 12; i++) g.fillRect((i * 71) % w, 30 + (i * 13) % 60, 3, 3);
});

ajouter(scene, new THREE.PlaneGeometry(5.6, 2.1),
  new THREE.MeshBasicMaterial({ map: texVille, toneMapped: false }), 0, 2.0, -2.97);

// Les montants de la verrière
const montant = metal(0x2d3a4b, 0.4);
[-2.8, -1.4, 0, 1.4, 2.8].forEach(function (x) {
  ajouter(scene, boite(0.07, 2.2, 0.08), montant, x, 2.0, -2.94);
});
ajouter(scene, boite(5.7, 0.08, 0.1), montant, 0, 3.07, -2.94);
ajouter(scene, boite(5.7, 0.08, 0.1), montant, 0, 0.93, -2.94);


/* ---------------------------------------------------------------------
   5. Le décor, qui n'est pas cliquable
   --------------------------------------------------------------------- */

const decorsAnimes = [];   // les éléments de décor qui bougent

// L'enseigne de la salle, au-dessus de la verrière
const texEnseigne = dessinerTexture(512, 96, function (g) {
  g.font = 'bold 56px Segoe UI, Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = '#4fd8ff';
  g.shadowBlur = 24;
  g.fillStyle = '#e8fbff';
  g.fillText('TRANSPORTS  2046', 256, 50);
});
ajouter(scene, new THREE.PlaneGeometry(3.6, 0.68),
  new THREE.MeshBasicMaterial({ map: texEnseigne, transparent: true, toneMapped: false }), 0, 3.42, -2.9);

// Les cercles lumineux posés au sol sous chaque véhicule
function marquageSol(x, z, rayon) {
  const anneau = ajouter(scene, new THREE.RingGeometry(rayon - 0.05, rayon, 48), neon(0x2b6fff, 1.1), x, 0.012, z);
  anneau.rotation.x = -Math.PI / 2;
}

// Le bassin, pour la navette sous-marine
const BASSIN = { x: -3.2, z: 1.7, r: 1.5 };

const rebord = ajouter(scene, new THREE.TorusGeometry(BASSIN.r, 0.07, 12, 48), metal(0x44525f, 0.4), BASSIN.x, 0.07, BASSIN.z);
rebord.rotation.x = Math.PI / 2;

const fondBassin = ajouter(scene, new THREE.CircleGeometry(BASSIN.r, 48), mat(0x05131c, { roughness: 1 }), BASSIN.x, 0.01, BASSIN.z);
fondBassin.rotation.x = -Math.PI / 2;

const eau = ajouter(scene, new THREE.CircleGeometry(BASSIN.r - 0.02, 48),
  new THREE.MeshPhysicalMaterial({
    color: 0x1a6f9e, transparent: true, opacity: 0.6,
    roughness: 0.05, metalness: 0.2, emissive: 0x0a3550, emissiveIntensity: 0.6
  }), BASSIN.x, 0.1, BASSIN.z);
eau.rotation.x = -Math.PI / 2;

const lumiereEau = new THREE.PointLight(0x4fd8ff, 8, 4);
lumiereEau.position.set(BASSIN.x, 0.6, BASSIN.z);
scene.add(lumiereEau);

// Des ondes qui s'écartent à la surface de l'eau
const ondes = [];
for (let i = 0; i < 3; i++) {
  const o = ajouter(scene, new THREE.RingGeometry(0.2, 0.24, 40), neon(0x8fe8ff, 1.2), BASSIN.x, 0.11, BASSIN.z);
  o.rotation.x = -Math.PI / 2;
  o.material.transparent = true;
  o.userData.decalage = i / 3;
  ondes.push(o);
}
decorsAnimes.push(function (t) {
  ondes.forEach(function (o) {
    const avance = (t * 0.35 + o.userData.decalage) % 1;
    const taille = 0.3 + avance * (BASSIN.r - 0.35) / 0.24;
    o.scale.set(taille, taille, 1);
    o.material.opacity = 0.55 * (1 - avance);
  });
  eau.position.y = 0.1 + Math.sin(t * 1.2) * 0.012;
});

// Deux bacs à plantes
function bacPlante(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  ajouter(g, cylindre(0.3, 0.26, 0.45), mat(0x2a3542, { roughness: 0.8 }), 0, 0.22, 0);
  ajouter(g, new THREE.TorusGeometry(0.3, 0.02, 8, 32), neon(0x4fd8ff, 0.8), 0, 0.44, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const f = ajouter(g, new THREE.ConeGeometry(0.05, 0.75, 6), mat(0x2f8f5e, { roughness: 0.8 }),
      Math.cos(a) * 0.11, 0.82, Math.sin(a) * 0.11);
    f.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
  }
  scene.add(g);
}
bacPlante(-4.9, -1.6);
bacPlante(4.9, -1.6);

// Un banc pour les visiteurs
function banc(x, z, rotation) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  ajouter(g, boite(1.5, 0.12, 0.5), mat(0x27313d, { roughness: 0.5 }), 0, 0.45, 0);
  ajouter(g, boite(1.5, 0.03, 0.52), neon(0x2b6fff, 0.7), 0, 0.38, 0);
  [-0.6, 0.6].forEach(function (dx) {
    ajouter(g, boite(0.08, 0.4, 0.4), metal(0x3a4654, 0.4), dx, 0.2, 0);
  });
  scene.add(g);
}
banc(4.6, 3.3, -0.3);
banc(-4.7, 3.8, 0.35);

// La borne d'accueil, avec son écran
const borne = new THREE.Group();
borne.position.set(4.9, 0, 1.9);
borne.rotation.y = -0.6;
ajouter(borne, cylindre(0.22, 0.3, 0.08, 24), metal(0x3a4654, 0.4), 0, 0.04, 0);
ajouter(borne, boite(0.5, 1.3, 0.1), mat(0x1c242f, { roughness: 0.5 }), 0, 0.72, 0);
const texBorne = dessinerTexture(128, 256, function (g, w, h) {
  g.fillStyle = '#04121c';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#4fd8ff';
  g.font = 'bold 17px Segoe UI, Arial';
  g.fillText('PLAN', 12, 30);
  g.fillText('DU MUSÉE', 12, 52);
  g.globalAlpha = 0.6;
  for (let i = 0; i < 7; i++) g.fillRect(12, 80 + i * 22, 20 + (i * 29) % 80, 9);
  g.globalAlpha = 1;
  g.strokeStyle = '#4fd8ff';
  g.lineWidth = 2;
  g.strokeRect(10, 70, w - 20, 170);
});
ajouter(borne, new THREE.PlaneGeometry(0.42, 1.1),
  new THREE.MeshBasicMaterial({ map: texBorne, toneMapped: false }), 0, 0.75, 0.052);
scene.add(borne);

// Deux panneaux explicatifs sur le mur de gauche
function panneauMural(z, titre) {
  const tex = dessinerTexture(256, 160, function (g, w, h) {
    g.fillStyle = '#121a24';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#4fd8ff';
    g.fillRect(0, 0, w, 4);
    g.font = 'bold 20px Segoe UI, Arial';
    g.fillText(titre, 14, 36);
    g.fillStyle = 'rgba(210,228,245,.55)';
    for (let i = 0; i < 6; i++) g.fillRect(14, 56 + i * 16, w - 28 - (i % 3) * 40, 7);
  });
  const p = ajouter(scene, new THREE.PlaneGeometry(1.2, 0.75),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), -5.46, 1.8, z);
  p.rotation.y = Math.PI / 2;
}
panneauMural(-0.6, 'SE DÉPLACER EN 2046');
panneauMural(3.2, 'IL Y A 20 ANS');


/* ---------------------------------------------------------------------
   6. Les véhicules exposés
   Chaque fonction fabrique un véhicule et lui donne sa propre animation,
   rangée dans groupe.userData.animer(temps, force).
   « force » vaut 0 quand la souris est ailleurs et monte vers 1 quand
   elle est sur l'objet : c'est ce qui amplifie l'animation au survol.
   --------------------------------------------------------------------- */

// --- Le train à sustentation magnétique ---
function creerTrainMaglev() {
  const g = new THREE.Group();
  const blanc = metal(0xeef4fa, 0.22);

  const corps = ajouter(g, new THREE.CapsuleGeometry(0.42, 2.0, 12, 24), blanc);
  corps.rotation.z = Math.PI / 2;

  const nez = ajouter(g, new THREE.ConeGeometry(0.42, 1.5, 24), blanc, 1.55, 0, 0);
  nez.rotation.z = -Math.PI / 2;

  // Le bandeau de vitres, de chaque côté
  [-1, 1].forEach(function (cote) {
    ajouter(g, boite(2.4, 0.26, 0.04), verre(0x08131f, 0.85), -0.1, 0.12, cote * 0.41);
  });
  // Le pare-brise
  ajouter(g, boite(0.5, 0.24, 0.5), verre(0x08131f, 0.85), 1.5, 0.12, 0).rotation.z = -0.25;

  // La bande lumineuse, qui s'allume plus fort au survol
  const bande = ajouter(g, boite(3.2, 0.06, 0.86), neon(0x4fd8ff, 1.6), 0, -0.16, 0);

  // Les jupes qui encadrent le rail
  [-1, 1].forEach(function (cote) {
    ajouter(g, boite(2.8, 0.18, 0.1), metal(0x55626f, 0.35), 0, -0.38, cote * 0.34);
  });

  g.userData.animer = function (t, f) {
    // Le train lévite : il monte et descend très légèrement
    g.position.y = g.userData.yBase + Math.sin(t * 1.4) * 0.025 + f * 0.09;
    // Au survol, il avance un peu, comme s'il démarrait
    g.position.x = g.userData.xBase + Math.sin(t * 0.9) * 0.05 * f + f * 0.25;
    bande.material.emissiveIntensity = 1.6 + f * 2.6 + Math.sin(t * 3) * 0.2;
  };
  return g;
}

// --- La voiture volante ---
function creerVoitureVolante() {
  const g = new THREE.Group();
  const carrosserie = metal(0xc2cbd6, 0.2);

  const corps = ajouter(g, bille(1, 32), carrosserie);
  corps.scale.set(1.35, 0.3, 0.55);

  const toit = ajouter(g, bille(1, 32), verre(0x0a1620, 0.75), -0.1, 0.2, 0);
  toit.scale.set(0.7, 0.26, 0.44);

  // Les ailes, légèrement relevées
  [-1, 1].forEach(function (cote) {
    const aile = ajouter(g, boite(1.0, 0.045, 1.5), carrosserie, -0.15, 0.03, cote * 0.95);
    aile.rotation.x = cote * 0.06;
    ajouter(g, boite(0.22, 0.04, 0.5), carrosserie, 0.45, 0.06, cote * 1.55).rotation.x = cote * 0.3;
  });

  // Les bandes lumineuses des flancs
  const bandes = [];
  [-1, 1].forEach(function (cote) {
    bandes.push(ajouter(g, boite(1.9, 0.035, 0.03), neon(0x4fd8ff, 2), 0.1, 0.02, cote * 0.54));
  });

  // Les roues, à moitié rentrées sous la carrosserie
  [[0.75, 0.42], [0.75, -0.42], [-0.8, 0.42], [-0.8, -0.42]].forEach(function (p) {
    const r = ajouter(g, cylindre(0.2, 0.2, 0.12, 20), mat(0x15181d, { roughness: 0.9 }), p[0], -0.13, p[1]);
    r.rotation.x = Math.PI / 2;
  });

  // L'hélice arrière
  const moyeu = ajouter(g, cylindre(0.08, 0.08, 0.12, 16), metal(0x6d7988, 0.3), -1.35, 0.02, 0);
  moyeu.rotation.z = Math.PI / 2;
  const helice = new THREE.Group();
  helice.position.set(-1.42, 0.02, 0);
  for (let i = 0; i < 3; i++) {
    const pale = ajouter(helice, boite(0.03, 0.5, 0.1), metal(0x9aa6b4, 0.3), 0, 0.26, 0);
    pale.rotation.x = (i / 3) * Math.PI * 2;
    pale.position.set(0, Math.cos((i / 3) * Math.PI * 2) * 0.26, Math.sin((i / 3) * Math.PI * 2) * 0.26);
    pale.rotation.x = (i / 3) * Math.PI * 2;
  }
  g.add(helice);

  // Les deux réacteurs sous la voiture, et leur souffle
  const souffles = [];
  [-0.6, 0.6].forEach(function (dx) {
    const buse = ajouter(g, cylindre(0.14, 0.1, 0.1, 16), metal(0x55606d, 0.3), dx, -0.2, 0);
    ajouter(g, cylindre(0.1, 0.1, 0.02, 16), neon(0x8fe8ff, 3), dx, -0.26, 0);
    for (let i = 0; i < 3; i++) {
      const p = ajouter(g, bille(0.06, 10), neon(0x4fd8ff, 2.2), dx, -0.3, 0);
      p.material.transparent = true;
      p.userData.decalage = i / 3;
      p.userData.x = dx;
      souffles.push(p);
    }
    return buse;
  });

  g.userData.animer = function (t, f) {
    // Elle plane en permanence, et monte plus haut quand on la survole
    g.position.y = g.userData.yBase + Math.sin(t * 1.1) * 0.07 + f * 0.45;
    g.rotation.z = Math.sin(t * 0.8) * 0.03 - f * 0.1;   // elle pique du nez en accélérant
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.5) * 0.04;
    helice.rotation.x += 0.25 + f * 0.6;                 // l'hélice tourne plus vite au survol

    // Le souffle des réacteurs : des bulles qui descendent puis repartent du haut
    souffles.forEach(function (p) {
      const avance = (t * (0.7 + f * 0.9) + p.userData.decalage) % 1;
      p.position.set(p.userData.x, -0.3 - avance * 0.7, 0);
      const taille = 1 - avance * 0.6;
      p.scale.setScalar(taille);
      p.material.opacity = (0.7 - avance * 0.7) * (0.5 + f * 0.5);
    });
  };
  return g;
}

// --- La capsule individuelle ---
function creerCapsuleIndividuelle() {
  const g = new THREE.Group();
  // Carrosserie claire plutôt que métal pur : la salle est sombre et
  // un métal très réfléchissant y paraîtrait tout noir.
  const coque = mat(0xdfe6ee, { metalness: 0.45, roughness: 0.3 });

  const corps = ajouter(g, bille(1, 32), coque, 0, 0.75, 0);
  corps.scale.set(0.62, 0.75, 0.85);

  // La grande vitre avant
  const vitre = ajouter(g, bille(1, 32), verre(0x7fc4e8, 0.45), 0, 0.85, 0.22);
  vitre.scale.set(0.5, 0.5, 0.72);

  // Le trait de la portière
  const porte = ajouter(g, new THREE.TorusGeometry(0.42, 0.012, 8, 32), neon(0x4fd8ff, 1.2), -0.37, 0.8, 0);
  porte.rotation.y = Math.PI / 2;
  porte.scale.set(1, 1.1, 1);

  // Le bandeau lumineux du bas
  const bandeau = ajouter(g, new THREE.TorusGeometry(0.62, 0.03, 10, 40), neon(0x4fd8ff, 2), 0, 0.28, 0);
  bandeau.rotation.x = Math.PI / 2;
  bandeau.scale.set(1, 1.3, 1);

  // Le toit et sa signalisation
  ajouter(g, cylindre(0.18, 0.22, 0.06, 20), metal(0x5d6977, 0.3), 0, 1.5, 0);
  const phare = ajouter(g, bille(0.07, 14), neon(0x8fe8ff, 3), 0, 1.56, 0);

  // Les quatre petites roues
  [[0.42, 0.5], [-0.42, 0.5], [0.42, -0.5], [-0.42, -0.5]].forEach(function (p) {
    const r = ajouter(g, cylindre(0.16, 0.16, 0.1, 18), mat(0x15181d, { roughness: 0.9 }), p[0], 0.16, p[1]);
    r.rotation.z = Math.PI / 2;
  });

  g.userData.animer = function (t, f) {
    g.position.y = g.userData.yBase + Math.sin(t * 1.6) * 0.015;
    // Au survol, la capsule pivote vers le visiteur
    g.rotation.y = g.userData.ryBase + f * 0.5;
    bandeau.material.emissiveIntensity = 2 + Math.sin(t * 2.5) * 0.5 + f * 2;
    phare.material.emissiveIntensity = 2.5 + Math.abs(Math.sin(t * 3)) * 2;
  };
  return g;
}

// --- L'avion supersonique, suspendu au plafond ---
function creerAvionSupersonique() {
  const g = new THREE.Group();
  const blanc = metal(0xf2f5f9, 0.25);

  const fuselage = ajouter(g, cylindre(0.14, 0.16, 2.6, 20), blanc);
  fuselage.rotation.z = Math.PI / 2;

  const nez = ajouter(g, new THREE.ConeGeometry(0.14, 1.5, 20), blanc, 2.0, 0, 0);
  nez.rotation.z = -Math.PI / 2;

  const queue = ajouter(g, new THREE.ConeGeometry(0.16, 0.6, 20), blanc, -1.55, 0, 0);
  queue.rotation.z = Math.PI / 2;

  // Les ailes delta, dessinées comme un triangle puis mises à plat
  const forme = new THREE.Shape();
  forme.moveTo(0.9, 0);
  forme.lineTo(-1.1, 0);
  forme.lineTo(-0.7, 1.3);
  forme.lineTo(0.5, 0.12);
  const geoAile = new THREE.ExtrudeGeometry(forme, { depth: 0.05, bevelEnabled: false });

  [-1, 1].forEach(function (cote) {
    const aile = ajouter(g, geoAile, blanc, -0.3, -0.04, 0);
    aile.rotation.x = Math.PI / 2;
    aile.scale.z = 1;
    aile.scale.y = cote;   // l'aile de droite est l'image inversée de celle de gauche
  });

  // La dérive
  const deriveForme = new THREE.Shape();
  deriveForme.moveTo(0, 0);
  deriveForme.lineTo(-0.7, 0);
  deriveForme.lineTo(-0.5, 0.65);
  deriveForme.lineTo(0, 0.1);
  ajouter(g, new THREE.ExtrudeGeometry(deriveForme, { depth: 0.04, bevelEnabled: false }), blanc, -1.1, 0.1, -0.02);

  // Les deux moteurs, avec leur tuyère allumée
  const tuyeres = [];
  [-1, 1].forEach(function (cote) {
    const m = ajouter(g, cylindre(0.13, 0.13, 0.8, 18), metal(0xaeb8c4, 0.3), -0.75, -0.14, cote * 0.42);
    m.rotation.z = Math.PI / 2;
    const flamme = ajouter(g, cylindre(0.1, 0.05, 0.18, 14), neon(0x7fd4ff, 2.5), -1.2, -0.14, cote * 0.42);
    flamme.rotation.z = Math.PI / 2;
    tuyeres.push(flamme);
  });

  g.userData.animer = function (t, f) {
    // Il tourne lentement sur lui-même, comme une maquette suspendue
    g.rotation.y = g.userData.ryBase + t * 0.16;
    g.rotation.z = Math.sin(t * 0.7) * 0.06 + f * 0.12;
    g.position.y = g.userData.yBase + Math.sin(t * 0.9) * 0.04 + f * 0.12;
    tuyeres.forEach(function (fl) {
      fl.material.emissiveIntensity = 2 + f * 3 + Math.sin(t * 6) * 0.4;
      fl.scale.x = 1 + f * 1.6;
    });
  };
  return g;
}

// --- La navette sous-marine, posée dans le bassin ---
function creerNavetteSousMarine() {
  const g = new THREE.Group();
  const coque = metal(0xe3e9ef, 0.3);

  const corps = ajouter(g, bille(1, 32), coque);
  corps.scale.set(0.85, 0.3, 0.6);

  // La bulle d'observation
  const bulle3d = ajouter(g, bille(1, 32), verre(0x9fd8f0, 0.35), 0.05, 0.12, 0);
  bulle3d.scale.set(0.6, 0.45, 0.5);

  ajouter(g, new THREE.TorusGeometry(0.5, 0.025, 10, 40), metal(0x9aa6b4, 0.3), 0.05, 0.12, 0).rotation.x = Math.PI / 2;

  // Les deux propulseurs
  [-1, 1].forEach(function (cote) {
    const p = ajouter(g, cylindre(0.12, 0.12, 0.3, 16), metal(0x6d7988, 0.3), -0.55, -0.02, cote * 0.5);
    p.rotation.z = Math.PI / 2;
    ajouter(g, new THREE.TorusGeometry(0.13, 0.02, 8, 20), metal(0x9aa6b4, 0.3), -0.7, -0.02, cote * 0.5).rotation.y = Math.PI / 2;
  });

  // Les phares avant
  const phares = [];
  [-1, 1].forEach(function (cote) {
    phares.push(ajouter(g, bille(0.07, 14), neon(0xd9f4ff, 3), 0.72, -0.05, cote * 0.18));
  });

  g.userData.animer = function (t, f) {
    // Elle flotte sur l'eau et s'enfonce un peu au survol, comme si elle plongeait
    g.position.y = g.userData.yBase + Math.sin(t * 1.3) * 0.035 - f * 0.12;
    g.rotation.z = Math.sin(t * 1.0) * 0.05;
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.45) * 0.12 + f * 0.25;
    phares.forEach(function (p) { p.material.emissiveIntensity = 2.5 + f * 3; });
  };
  return g;
}

// --- Le drone de livraison ---
function creerDroneLivraison() {
  const g = new THREE.Group();
  const coque = metal(0xdfe5ec, 0.3);

  ajouter(g, boite(0.34, 0.13, 0.34), coque);
  ajouter(g, bille(0.1, 16), mat(0x1b2430, { roughness: 0.5 }), 0, -0.04, 0.14);  // la caméra du drone
  ajouter(g, boite(0.18, 0.04, 0.03), neon(0x4fd8ff, 2.2), 0, 0.03, 0.18);

  const helices = [];
  [[0.34, 0.34], [-0.34, 0.34], [0.34, -0.34], [-0.34, -0.34]].forEach(function (p) {
    ajouter(g, boite(0.42, 0.04, 0.06), mat(0x2c3845, { roughness: 0.6 }), p[0] / 2, 0, p[1] / 2).rotation.y = Math.atan2(p[1], p[0]);
    ajouter(g, cylindre(0.06, 0.06, 0.06, 14), metal(0x6d7988, 0.3), p[0], 0.04, p[1]);
    ajouter(g, new THREE.TorusGeometry(0.19, 0.012, 8, 28), mat(0x2c3845, { roughness: 0.6 }), p[0], 0.06, p[1]).rotation.x = Math.PI / 2;

    const h = new THREE.Group();
    h.position.set(p[0], 0.07, p[1]);
    for (let i = 0; i < 2; i++) {
      const pale = ajouter(h, boite(0.34, 0.008, 0.05), mat(0x33404f, { roughness: 0.6 }));
      pale.rotation.y = i * Math.PI / 2;
    }
    g.add(h);
    helices.push(h);
  });

  // Le colis accroché sous le drone
  [-1, 1].forEach(function (cote) {
    ajouter(g, cylindre(0.006, 0.006, 0.22, 6), mat(0x9aa6b4), cote * 0.1, -0.14, 0);
  });
  const colis = ajouter(g, boite(0.26, 0.2, 0.22), mat(0xb98b5a, { roughness: 0.9 }), 0, -0.35, 0);
  ajouter(g, boite(0.27, 0.03, 0.03), mat(0xe8eef4, { roughness: 0.9 }), 0, -0.26, 0);

  g.userData.animer = function (t, f) {
    helices.forEach(function (h, i) { h.rotation.y += 0.55 + f * 0.9 + i * 0.002; });
    g.position.y = g.userData.yBase + Math.sin(t * 1.8) * 0.05 + f * 0.3;
    g.rotation.z = Math.sin(t * 1.2) * 0.05 - f * 0.18;   // il penche quand il part livrer
    g.rotation.y = g.userData.ryBase + Math.sin(t * 0.6) * 0.15;
    colis.rotation.y = Math.sin(t * 1.4) * 0.12;
  };
  return g;
}


/* ---------------------------------------------------------------------
   7. La mise en place des véhicules dans la salle
   --------------------------------------------------------------------- */

// Pour ajouter un objet : une entrée ici + une entrée dans $objets (principal.php)
const EXPOSITION = [
  { cle: 'maglev',    fabrique: creerTrainMaglev,         x:  0.0, y: 1.05, z: -2.2, ry:  0.00, echelle: 1.00 },
  { cle: 'volante',   fabrique: creerVoitureVolante,      x: -2.9, y: 1.45, z: -0.9, ry:  0.55, echelle: 0.95 },
  { cle: 'capsule',   fabrique: creerCapsuleIndividuelle, x:  3.2, y: 0.00, z:  0.9, ry: -0.18, echelle: 1.00 },
  { cle: 'avion',     fabrique: creerAvionSupersonique,   x:  1.5, y: 2.60, z: -1.7, ry:  0.35, echelle: 0.70 },
  { cle: 'sousmarin', fabrique: creerNavetteSousMarine,   x: -3.2, y: 0.26, z:  1.7, ry:  0.70, echelle: 0.85 },
  { cle: 'drone',     fabrique: creerDroneLivraison,      x:  1.0, y: 2.15, z:  2.3, ry: -0.40, echelle: 1.30 }
];

const OBJETS3D = {};      // la clé d'un objet vers son groupe 3D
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
  g.userData.force = 0;

  // Chaque objet a ses propres matériaux, sinon allumer l'un allumerait les autres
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

// Un projecteur braqué sur chaque véhicule, placé d'après sa position
EXPOSITION.forEach(function (e) {
  const f = new THREE.SpotLight(0xeaf6ff, 26, 12, 0.55, 0.7);
  f.position.set(e.x, 3.7, e.z + 0.9);
  f.target.position.set(e.x, e.y, e.z);
  scene.add(f, f.target);
});

// Les supports : rail du maglev et câbles de l'avion
const rail = new THREE.Group();
rail.position.set(0, 0, -2.2);
[-1, 1].forEach(function (cote) {
  ajouter(rail, boite(6.0, 0.14, 0.2), metal(0x4a5663, 0.4), 0, 0.38, cote * 0.45);
  ajouter(rail, boite(6.0, 0.03, 0.06), neon(0x2b6fff, 1.2), 0, 0.46, cote * 0.45);
});
for (let x = -2.5; x <= 2.5; x += 1.25) {
  ajouter(rail, boite(0.3, 0.3, 1.2), mat(0x1e2832, { roughness: 0.9 }), x, 0.16, 0);
}
scene.add(rail);

[-0.5, 0.9].forEach(function (dx) {
  ajouter(scene, cylindre(0.008, 0.008, 1.2, 6), mat(0x7b8694), 1.5 + dx, 3.25, -1.7);
});

// Les marquages lumineux au sol
marquageSol(-2.9, -0.9, 1.3);
marquageSol(3.2, 0.9, 1.0);
marquageSol(1.0, 2.3, 0.8);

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
