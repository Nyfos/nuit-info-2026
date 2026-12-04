<?php
/* =====================================================================
   SALLE DE L'ESPACE — contenu de la salle
   C'est le seul endroit à modifier pour changer les textes du musée.
   Chaque clé ('station', 'vaisseau', ...) est reprise dans js/salle.js
   pour savoir quelle maquette correspond à quelle fiche.
   ===================================================================== */

$theme = [
  'titre'   => "Salle de l'Espace",
  'periode' => '2006 – 2046'
];

$objets = [
  'spatial' => [
    'nom'   => "Capsule de tourisme spatial",
    'annee' => '2046',
    'texte' => "Elle monte à cent kilomètres d'altitude, la limite au-delà de laquelle on considère qu'on a quitté l'atmosphère, laisse à ses passagers quelques minutes d'apesanteur et la vue de la courbure de la Terre, puis redescend sous parachutes. Le vol complet dure moins d'une heure. Les premiers vols privés de ce type remontent à 2021 et coûtaient alors plusieurs centaines de milliers d'euros la place. Le prix a baissé à mesure que les capsules sont devenues réutilisables, mais il reste hors de portée de la plupart des gens, et chaque vol a un coût écologique que le secteur peine à justifier. C'est la porte d'entrée de tout ce qui est exposé dans cette salle : avant d'habiter l'orbite, il a fallu apprendre à y faire monter des gens ordinaires."
  ],
  'hotel' => [
    'nom'   => "Hôtel spatial",
    'annee' => '2038',
    'texte' => "Un anneau de deux cents mètres de diamètre qui tourne lentement sur lui-même. La rotation plaque les occupants contre la paroi extérieure et recrée une pesanteur, assez forte pour marcher, s'asseoir et dormir normalement. L'idée est ancienne, elle a été décrite dès les années 1950, mais elle demandait d'assembler en orbite une structure bien plus grande que tout ce qu'on y avait monté. Les navettes s'amarrent au moyeu, au centre, là où la rotation ne se fait presque pas sentir et où l'on flotte encore. Le passage du moyeu vers l'anneau, par les rayons, est le moment où les visiteurs sentent leur poids revenir peu à peu."
  ],
  'vaisseau' => [
    'nom'   => "Vaisseau interstellaire",
    'annee' => '2046',
    'texte' => "Le premier vaisseau conçu pour sortir du système solaire avec un équipage à bord. Ses moteurs à plasma ne poussent presque rien, mais ils poussent sans interruption pendant des années, là où une fusée chimique brûle tout son carburant en quelques minutes. C'est ce qui change tout : l'accélération, même minuscule, finit par donner des vitesses hors de portée des fusées classiques. L'équipage voyage en sommeil prolongé, par relais, une poignée de personnes réveillées à la fois. Même ainsi, l'étoile la plus proche reste à plusieurs dizaines d'années de voyage : ceux qui partent savent qu'ils ne reverront pas la Terre."
  ],
  'ascenseur' => [
    'nom'   => "Ascenseur spatial",
    'annee' => '2043',
    'texte' => "Un câble tendu entre un point de l'équateur et un contrepoids placé au-delà de l'orbite géostationnaire, à 36 000 kilomètres. La rotation de la Terre maintient l'ensemble en tension, et des cabines y montent à l'électricité, sans fusée ni carburant. L'idée a été formulée en 1895 par Constantin Tsiolkovski, et elle est restée bloquée plus d'un siècle sur un seul point : aucun matériau connu n'était assez résistant pour supporter son propre poids sur une telle longueur. Les fibres de carbone produites aujourd'hui s'en approchent. Si un tel câble tient, le coût d'un kilo envoyé en orbite est divisé par cent, et tout ce qui est exposé dans cette salle devient envisageable."
  ],
  'ville' => [
    'nom'   => "Ville dans l'espace",
    'annee' => '2044',
    'texte' => "Un cylindre creux de plusieurs kilomètres de long, qui tourne sur son axe. Les habitants vivent sur sa face intérieure, tenus au sol par la rotation. Les champs, les lacs et les maisons tapissent la paroi, et le ciel que l'on voit en levant la tête, ce n'est pas le ciel : c'est l'autre côté de la ville, à un kilomètre au-dessus. De grands miroirs extérieurs renvoient la lumière du Soleil à l'intérieur et règlent la durée du jour. Le physicien Gerard O'Neill avait décrit ce type d'habitat dès 1974. Ce qui manquait n'était pas le plan, mais une façon d'acheminer là-haut des millions de tonnes de matière, d'où l'intérêt des mines d'astéroïdes."
  ],
  'centrale' => [
    'nom'   => "Centrale solaire spatiale",
    'annee' => '2040',
    'texte' => "En orbite, il n'y a ni nuit, ni nuages, ni saisons : les panneaux reçoivent le Soleil en continu et produisent plusieurs fois ce que donnerait la même surface posée au sol. L'énergie est renvoyée vers la Terre par un faisceau de micro-ondes, que capte une antenne installée en plein désert. Le projet a toujours buté sur deux obstacles : le prix de la mise en orbite de plusieurs milliers de tonnes de panneaux, et la crainte du public vis-à-vis d'un faisceau d'énergie dirigé vers le sol, même à une puissance inoffensive. Le premier obstacle cède avec le coût du lancement. Le second est une affaire de confiance, et il se règle plus lentement."
  ],
  'mine' => [
    'nom'   => "Mine sur astéroïde",
    'annee' => '2041',
    'texte' => "Un astéroïde riche en métaux, exploité par des robots sans équipage à bord. Ce que l'on extrait ne redescend pas sur Terre : cela coûterait plus cher que de l'acheter ici. Tout sert sur place, à construire les stations, les vaisseaux et les villes orbitales sans rien faire monter depuis le sol. La ressource la plus recherchée n'est d'ailleurs pas un métal précieux mais la glace d'eau, qu'on sépare en hydrogène et en oxygène pour en faire du carburant. Un astéroïde devient alors une station-service. C'est ce calcul, et non la valeur du platine, qui a décidé les premières missions."
  ],
];

/* Petit raccourci pour échapper le texte affiché dans la page */
function h($t) { return htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= h($theme['titre']) ?></title>
<link rel="stylesheet" href="css/salle.css">
</head>
<body>

<!-- La scène 3D vient se dessiner ici -->
<div id="scene3d" aria-label="Salle de l'espace du musée, en 3D"></div>

<!-- Le menu latéral : il liste les maquettes, et il marche même sans la 3D -->
<aside id="tiroir" class="tiroir" aria-label="Liste des maquettes de la salle">
  <h2>Les maquettes</h2>
  <ul id="liste-objets">
    <?php $n = 0; foreach ($objets as $cle => $o): $n++; ?>
    <li>
      <button type="button" data-key="<?= h($cle) ?>">
        <span class="num"><?= $n ?></span>
        <span class="nom"><?= h($o['nom']) ?></span>
        <span class="an"><?= h($o['annee']) ?></span>
      </button>
    </li>
    <?php endforeach; ?>
  </ul>
</aside>

<button type="button" id="onglet" aria-expanded="false" aria-controls="tiroir">
  <span>Maquettes</span> <span id="chevron" aria-hidden="true">&rsaquo;</span>
</button>

<!-- L'étiquette qui suit la souris -->
<div id="bulle"></div>

<!-- La fenêtre d'information, cachée tant qu'on n'a pas cliqué -->
<div class="fond" id="fond">
  <div class="modale" role="dialog" aria-modal="false" aria-labelledby="m-titre">
    <button class="fermer" id="fermer" type="button" aria-label="Fermer la fenêtre">&#10005;</button>
    <div class="annee" id="m-annee"></div>
    <h2 id="m-titre"></h2>
    <p id="m-texte"></p>
  </div>
</div>

<!-- On passe les données PHP au JavaScript -->
<script>
  window.OBJETS = <?= json_encode($objets, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
</script>

<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
  }
}
</script>

<script type="module" src="js/salle.js"></script>

</body>
</html>
