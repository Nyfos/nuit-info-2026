<?php
/* ===== CONTENU À MODIFIER : nom, année, texte de chaque objet ===== */
$theme = ['titre' => 'Salle de la Santé et de la Médecine', 'periode' => '2006 – 2046'];

$objets = [
  'bioimpression' => ['nom'=>'Bio-impression 3D d\'organes', 'annee'=>'2038', 'texte'=>'Des imprimantes déposent couche après couche des cellules vivantes du patient pour fabriquer un cœur, un rein ou un foie sur mesure. Plus de liste d\'attente, plus de risque de rejet : l\'organe est une copie fidèle de celui qu\'il remplace.'],
  'nanorobots'    => ['nom'=>'Nanorobots et gélules intelligentes', 'annee'=>'2043', 'texte'=>'Des micro-robots biodégradables naviguent dans le système sanguin pour cibler et détruire uniquement les cellules malades ou réparer des tissus de l\'intérieur. Avalés sous forme de gélules intelligentes, ils se dissolvent sans laisser de trace une fois leur mission terminée.'],
  'bci'           => ['nom'=>'Interfaces cerveau-machine et exosquelettes', 'annee'=>'2035', 'texte'=>'Un casque lit les signaux du cerveau et les traduit en mouvements : une personne paralysée marche de nouveau grâce à son exosquelette, simplement en pensant à faire un pas.'],
  'arn'           => ['nom'=>'Les vaccins à ARN messager', 'annee'=>'2021', 'texte'=>'Au lieu d\'injecter le virus, on donne au corps le « mode d\'emploi » pour fabriquer lui-même une protéine inoffensive et apprendre à se défendre. Mise au point en quelques semaines, la technique s\'étend ensuite à la grippe, au paludisme et aux vaccins personnalisés contre certains cancers.'],
  'alzheimer'     => ['nom'=>'Avancées dans le traitement des maladies (Alzheimer)', 'annee'=>'2034', 'texte'=>'Dépistage précoce par simple prise de sang, anticorps qui nettoient les plaques amyloïdes du cerveau, traitements ciblés : Alzheimer devient une maladie que l\'on détecte tôt et que l\'on ralentit, voire que l\'on prévient.'],
  'repousse'      => ['nom'=>'Machine à faire repousser les membres', 'annee'=>'2044', 'texte'=>'Plongé dans un bain de facteurs de croissance, le membre perdu est reconstruit os, muscles, nerfs et peau, à partir des cellules du patient. La machine guide la régénération, comme le font naturellement certaines salamandres.'],
  'muscles'       => ['nom'=>'Révolution musculaire', 'annee'=>'2040', 'texte'=>'Thérapies géniques contre les myopathies, muscles régénérés en laboratoire, fibres artificielles trois fois plus puissantes : la fonte musculaire liée à l\'âge ou à la maladie n\'est plus une fatalité.'],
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
<div id="scene3d" aria-label="Salle de la santé du futur en 3D"></div>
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
