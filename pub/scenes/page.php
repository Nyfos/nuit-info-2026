<?php
/* ===== CONTENU À MODIFIER : nom, année, texte de chaque objet ===== */
$theme = ['titre' => 'Salle de l\'Architecture et des Bâtiments', 'periode' => '2006 – 2046'];

$objets = [
  'maison_3d' => ['nom'=>'Impression 3D de maisons habitables','annee'=>'2031','texte'=>'Des robots géants extrudent des murs en béton bas-carbone ou en terre crue locale en moins de 48 heures. Cela permet de construire des logements abordables ou des abris d\'urgence après des catastrophes naturelles, tout en réduisant les déchets de chantier de 60 %.'],
  'foret' => ['nom'=>'Les Forêts Verticales','annee'=>'2014','texte'=>'Imaginées par Stefano Boeri, ces tours accueillent des milliers d\'arbres et d\'arbustes sur leurs façades. Elles absorbent le CO₂, produisent de l\'oxygène, filtrent les particules fines et créent un microclimat frais en été.'],
  'beton' => ['nom'=>'Le béton auto-cicatrisant','annee'=>'2024','texte'=>'Mis au point notamment par le chercheur Hendrik Jonkers, ce matériau intègre des bactéries dormantes qui s\'activent au contact de l\'eau de pluie pour produire du calcaire et reboucher elles-mêmes les fissures.'],
  'fenetres' => ['nom'=>'Fenêtres solaires invisibles et vitrages adaptatifs','annee'=>'2038','texte'=>'Les surfaces vitrées des villes captent le spectre invisible de la lumière (ultraviolets et infrarouges) pour générer de l\'électricité sans perdre leur transparence, rendant chaque immeuble autosuffisant.'],
  'eponge' => ['nom'=>'Quartiers éponges et cités flottantes modulaires','annee'=>'2035','texte'=>'Face à la montée des eaux et aux pluies extrêmes, les villes intègrent des chaussées perméables qui stockent l\'eau et des quartiers amphibies sur flotteurs écologiques, capables de monter et descendre avec le niveau de la mer (inspirés des projets pilotes aux Pays-Bas et en Corée du Sud).'],
  'peau' => ['nom'=>'Peaux de bâtiments dépolluantes','annee'=>'2027','texte'=>'Des revêtements extérieurs enduits de dioxyde de titane photocatalytique qui, activés par la lumière du jour, décomposent les gaz d\'échappement et les polluants urbains au contact des murs.'],
];
/* ================================================================== */
function h($t){ return htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= h($theme['titre']) ?></title>
<link rel="stylesheet" href="style.css">
<script type="importmap">
{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}
</script>
</head>
<body>
<div id="scene3d" aria-label="Salle d'architecture du futur en 3D"></div>
<aside id="tiroir" class="tiroir" aria-label="Liste des objets de la salle">
  <h2>Les objets</h2>
  <ul id="liste-objets">
  <?php $n = 0; foreach ($objets as $k => $o): $n++; ?>
    <li><button type="button" data-key="<?= h($k) ?>"><span class="num"><?= $n ?></span><span class="nom"><?= h($o['nom']) ?></span><span class="an"><?= h($o['annee']) ?></span></button></li>
  <?php endforeach; ?>
  </ul>
</aside>
<button type="button" id="onglet" aria-expanded="false" aria-controls="tiroir"><span>Objets</span> <span id="chevron" aria-hidden="true">›</span></button>

<div id="bulle"></div>
<div class="fond" id="fond">
  <div class="modale" role="dialog" aria-modal="false" aria-labelledby="m-titre">
    <button class="fermer" id="fermer" type="button" aria-label="Fermer la fenêtre">✕</button>
    <div class="annee" id="m-annee"></div>
    <h2 id="m-titre"></h2>
    <p id="m-texte"></p>
  </div>
</div>

<script type="application/json" id="donnees"><?= json_encode($objets, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
