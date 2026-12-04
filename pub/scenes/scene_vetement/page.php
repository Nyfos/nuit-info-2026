<?php
/* ===== CONTENU À MODIFIER : nom, année, texte de chaque objet ===== */
$theme = ['titre' => 'Salle des Vêtements et de la Mode', 'periode' => '2006 – 2046'];

$objets = [
  'robe'       => ['nom'=>'Vêtement rétro-futuriste',  'annee'=>'2041', 'texte'=>'Exemple : le style des années 1920 réinterprété avec des tissus métalliques lumineux.'],
  'chaussures' => ['nom'=>'Chaussures connectées',     'annee'=>'2038', 'texte'=>'Exemple : des baskets qui mesurent la marche et s\'adaptent au terrain.'],
  'tshirt'     => ['nom'=>'T-shirt graphique à imprimé','annee'=>'2030','texte'=>'Exemple : un imprimé qui change de motif selon la lumière ou l\'humeur.'],
  'lunettes'   => ['nom'=>'Lunettes à réalité augmentée','annee'=>'2035','texte'=>'Exemple : des lunettes qui affichent les informations du monde autour de soi.'],
  'montre'     => ['nom'=>'Montre connectée',          'annee'=>'2022', 'texte'=>'Exemple : un bijou qui suit la santé de son porteur.'],
  'sac'        => ['nom'=>'Sac en matériaux recyclés', 'annee'=>'2029', 'texte'=>'Exemple : un sac de luxe fabriqué à partir de plastiques récupérés en mer.'],
  'miroir'     => ['nom'=>'Miroir d\'essayage virtuel','annee'=>'2033', 'texte'=>'Exemple : essayer une tenue sans l\'enfiler, grâce à un miroir intelligent.'],
  'robe_led'   => ['nom'=>'Robe à couleurs programmables','annee'=>'2036','texte'=>'Exemple : une robe dont les fibres lumineuses changent de teinte et de motif depuis une simple application.'],
  'veste_thermo'=>['nom'=>'Veste thermorégulatrice connectée','annee'=>'2040','texte'=>'Exemple : une veste qui chauffe ou rafraîchit selon la météo et la température du corps.'],
  'veste_recyclee'=>['nom'=>'Veste en textile recyclé','annee'=>'2032','texte'=>'Exemple : une veste tissée à partir de vieux vêtements et de bouteilles plastique collectés.'],
  'robe_3d'    => ['nom'=>'Robe imprimée en 3D','annee'=>'2037',    'texte'=>'Exemple : une robe imprimée d\'un seul tenant, sur mesure, sans couture ni chute de tissu.'],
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
<div id="scene3d" aria-label="Boutique de mode rétro-futuriste en 3D"></div>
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
