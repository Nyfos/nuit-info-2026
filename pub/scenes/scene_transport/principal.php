<?php
/* =====================================================================
   SALLE DES TRANSPORTS — contenu de la salle
   C'est le seul endroit à modifier pour changer les textes du musée.
   Chaque clé ('maglev', 'volante', ...) est reprise dans js/salle.js
   pour savoir quel objet 3D correspond à quelle fiche.
   ===================================================================== */

$theme = [
  'titre'   => 'Salle des Transports',
  'periode' => '2006 – 2046'
];

$objets = [
  'maglev' => [
    'nom'   => "Train Maglev",
    'annee' => '2035',
    'texte' => "Des électroaimants soulèvent la rame de quelques centimètres au-dessus de sa voie. Plus de roues, plus de contact, donc plus de frottement : il ne reste que la résistance de l'air, et la vitesse de croisière dépasse les 600 km/h. La technique n'a rien de nouveau, le maglev de Shanghai roule depuis 2004, mais il ne fait que trente kilomètres. Ce qui a changé en vingt ans, c'est le prix du kilomètre de voie, longtemps trois fois plus cher qu'une ligne à grande vitesse ordinaire. Si les grandes lignes finissent par sortir de terre, un Paris-Marseille passerait sous les deux heures de gare à gare, sans avion et sans carburant."
  ],
  'volante' => [
    'nom'   => "Voiture volante",
    'annee' => '2041',
    'texte' => "Elle roule en ville comme une voiture, puis déplie ses ailes et décolle à la verticale sur ses rotors. L'idée date des années 1950 et elle est longtemps restée un fantasme de salon : il manquait des batteries assez légères et un pilotage automatique assez sûr. Les deux sont arrivés, et avec eux une autre difficulté, le bruit. Faire passer des centaines d'appareils au-dessus des habitations suppose des couloirs aériens, des aires d'atterrissage sur les toits et des règles de circulation qui n'existent pas encore. Son usage le plus crédible n'est pas le trajet quotidien mais la liaison rapide entre un aéroport et un centre-ville, ou l'accès à des zones mal desservies par la route."
  ],
  'capsule' => [
    'nom'   => "Capsule individuelle",
    'annee' => '2038',
    'texte' => "Une cabine sans volant ni conducteur, qu'on appelle depuis son téléphone. Elle vient se garer devant vous, vous dépose, puis repart aussitôt chercher quelqu'un d'autre : elle ne stationne jamais. C'est là son effet le plus visible sur la ville. Une voiture particulière passe plus de 90 % de sa vie à l'arrêt, et les places de parking occupent une part énorme de l'espace urbain. Une flotte de capsules partagées remplace plusieurs milliers de voitures immobiles, et les rues qu'elles libèrent redeviennent des trottoirs, des pistes cyclables ou des arbres. Reste la question du coût du trajet et de ce qu'on fait des gens qui vivaient de la conduite."
  ],
  'avion' => [
    'nom'   => "Avion supersonique",
    'annee' => '2033',
    'texte' => "Le Concorde a cessé de voler en 2003, et depuis, plus aucun avion de ligne n'a dépassé le mur du son. Deux choses l'avaient tué : la consommation de carburant et le bang supersonique, assez violent pour que le survol des terres habitées soit interdit. Les appareils d'aujourd'hui travaillent justement là-dessus, avec des formes allongées qui étalent l'onde de choc au lieu de la concentrer, et des moteurs conçus pour des carburants de synthèse. L'objectif affiché est un Paris-New York en trois heures et demie, pour un prix de billet proche de l'actuelle classe affaires. Le pari reste fragile : il suppose que le carburant propre soit produit en quantité, ce qui est loin d'être acquis."
  ],
  'sousmarin' => [
    'nom'   => "Navette sous-marine",
    'annee' => '2044',
    'texte' => "Une bulle d'acrylique épaisse montée sur une coque pressurisée, poussée par des moteurs électriques silencieux. Une dizaine de passagers s'installent à l'intérieur et descendent observer les fonds marins, là où l'on ne voyait jusqu'ici que des images. Les sous-marins de tourisme existaient déjà, mais ils étaient réservés à quelques sites et à quelques fortunes. Ce qui a changé, ce sont les batteries et les matériaux, qui ont fait tomber la taille et le prix de ces engins. L'accident du Titan en 2023 a aussi forcé le secteur à se doter de vraies règles de certification. Beaucoup de ces navettes servent autant au tourisme qu'à la surveillance des récifs et des fonds abîmés."
  ],
  'drone' => [
    'nom'   => "Drone de livraison",
    'annee' => '2029',
    'texte' => "Un appareil autonome qui transporte un colis de quelques kilos et le dépose sur un balcon ou dans un jardin, sans camion ni livreur. Les premiers essais datent du début des années 2010, mais ils butaient sur l'autonomie des batteries, la météo et surtout le droit : faire voler une machine sans pilote au-dessus d'une ville demande une autorisation que peu de pays accordaient. Les usages qui ont vraiment pris sont ceux où la route est mauvaise ou le temps compté : poches de sang entre deux hôpitaux, médicaments vers des villages isolés, pièces détachées sur un chantier. Pour le colis ordinaire, le camion reste souvent plus efficace, parce qu'il en transporte cent à la fois."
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
<div id="scene3d" aria-label="Salle des transports du futur en 3D"></div>

<!-- Le menu latéral : il liste les objets, et il marche même sans la 3D -->
<aside id="tiroir" class="tiroir" aria-label="Liste des objets de la salle">
  <h2>Les objets</h2>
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
  <span>Objets</span> <span id="chevron" aria-hidden="true">&rsaquo;</span>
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
