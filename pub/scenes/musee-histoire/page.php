<?php
/* ===== CONTENU À MODIFIER : nom, année, texte de chaque objet ===== */
$theme = ['titre' => 'Salle de l\'Histoire et du Patrimoine', 'periode' => '2006 – 2046'];

$objets = [
  'armure'     => ['nom'=>'Armure romaine intelligente','annee'=>'2034','texte'=>'Protège les personnes travaillant dans des environnements dangereux. Inspirée des armures romaines, elle utilise des matériaux capables d\'absorber les chocs et de détecter les blessures.'],
  'bibliotheque'=>['nom'=>'Bibliothèque d\'Alexandrie numérique','annee'=>'2028','texte'=>'Permet de préserver et rendre accessible le savoir humain. Elle reconstitue virtuellement les ouvrages du passé et permet à chacun de consulter les connaissances de différentes civilisations.'],
  'machine_volante'=>['nom'=>'Machine volante de Léonard de Vinci','annee'=>'2036','texte'=>'Facilite les secours aériens. Elle reprend les premières idées de machines volantes pour concevoir des drones capables d\'atteindre des zones difficiles d\'accès.'],
  'anticythere'=>['nom'=>'Calculateur d\'Anticythère 2.0','annee'=>'2040','texte'=>'Exemple : un calculateur à engrenages inspiré du mécanisme antique, qui prévoit les phénomènes du ciel avec une précision inégalée.'],
  'vitraux'    => ['nom'=>'Vitraux photovoltaïques','annee'=>'2033','texte'=>'Exemple : des vitraux inspirés des cathédrales, qui produisent de l\'électricité tout en laissant passer la lumière colorée.'],
  'telescope'  => ['nom'=>'Télescope de Galilée nouvelle génération','annee'=>'2038','texte'=>'Exemple : un télescope héritier de celui de Galilée, qui observe l\'univers avec une netteté jamais atteinte.'],
  'babel'      => ['nom'=>'Tour de Babel universelle','annee'=>'2044','texte'=>'Exemple : une traduction instantanée qui permet à tous les peuples de se comprendre, dans toutes les langues.'],
  'jardins'    => ['nom'=>'Jardins suspendus de Babylone','annee'=>'2030','texte'=>'Exemple : des jardins en terrasses au cœur des villes, qui rafraîchissent l\'air et produisent de la nourriture.'],
  'bathyscaphe'=>['nom'=>'Bathyscaphe nouvelle génération','annee'=>'2042','texte'=>'Exemple : un sous-marin qui explore les épaves et les cités englouties pour retrouver les traces du passé.'],
  'lascaux'    => ['nom'=>'Grotte de Lascaux interactive','annee'=>'2035','texte'=>'Exemple : une visite virtuelle de la grotte qui protège les peintures préhistoriques tout en les rendant accessibles à tous.'],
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
<div id="scene3d" aria-label="Salle de l'histoire en 3D"></div>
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
