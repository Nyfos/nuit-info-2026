<?php
/* =====================================================================
   SALLE DES ŒUVRES D'ART — contenu de la salle
   C'est le seul endroit à modifier pour changer les textes du musée.
   Chaque clé ('galactique', 'impression3d', ...) est reprise dans
   js/salle.js pour savoir quelle œuvre correspond à quelle fiche.
   ===================================================================== */

$theme = [
  'titre'   => "Salle des Œuvres d'art",
  'periode' => '2006 – 2046'
];

$objets = [
  'galactique' => [
    'nom'   => "Boule Galactique",
    'annee' => '2042',
    'texte' => "Une galaxie spirale enfermée dans une sphère de deux mètres, faite de milliers de points lumineux en suspension. L'œuvre joue sur une idée simple : la taille n'existe pas en soi, elle dépend d'où l'on regarde. Vue depuis la Terre, une étoile est un objet démesuré, un million de fois le volume de notre planète. Rapportée à sa galaxie, c'est un grain de sable parmi cent milliards d'autres. L'artiste a réglé la sphère pour qu'elle enfle quand un visiteur s'en approche : plus on s'avance pour mieux voir, plus l'objet devient grand, et l'on n'arrive jamais à le prendre en entier dans son regard."
  ],
  'fleur' => [
    'nom'   => "Fleur lumineuse",
    'annee' => '2036',
    'texte' => "Une fleur de trois mètres posée sur un bassin peu profond. Ses pétales sont en polymère fluorescent, assez souples pour onduler en continu, comme des plantes d'eau prises dans un courant lent. Chaque couronne bouge avec un léger retard sur la précédente, ce qui donne cette impression de respiration plutôt que de mécanique. Des capteurs placés sous le bassin détectent l'approche des visiteurs et font s'ouvrir les pétales un peu plus grand. L'artiste refuse le mot sculpture et parle d'un organisme : rien n'est figé, et deux visites ne donnent jamais exactement la même image."
  ],
  'vivante' => [
    'nom'   => "Œuvre vivante et évolutive",
    'annee' => '2037',
    'texte' => "La pièce n'est pas terminée, et elle ne le sera jamais. Elle est faite d'un matériau qui pousse, se rétracte et change de couleur au fil des semaines, selon la lumière et l'humidité de la salle. L'artiste a fixé les conditions de départ puis a renoncé à décider de la forme finale, ce qui déplace la question : l'œuvre, est-ce l'objet que l'on regarde ou le protocole qui le fait vivre ? Pour un musée, cela pose un problème concret. Conserver une œuvre, c'est d'ordinaire empêcher qu'elle change. Ici, l'empêcher de changer reviendrait à la tuer."
  ],
  'mainIA' => [
    'nom'   => "Sculpture animée par l'intelligence artificielle",
    'annee' => '2039',
    'texte' => "Une main mécanique montée sur un socle, qui réagit aux déplacements des visiteurs dans la salle. Elle écrit dans le vide, dessine des figures qu'elle ne reproduit jamais deux fois, et s'immobilise quand plus personne ne la regarde. Le mouvement n'est pas enregistré à l'avance : un modèle entraîné sur des gestes de dessinateurs décide en direct de la position de chaque doigt. L'œuvre est surtout une question sur l'auteur. Si le geste est produit par une machine, à partir de milliers de gestes humains qu'elle a appris, qui dessine vraiment ? L'artiste assume de ne pas trancher."
  ],
  'hologramme' => [
    'nom'   => "Tableau holographique",
    'annee' => '2034',
    'texte' => "Le cadre doré est resté, mais il est vide : l'image a quitté la toile et flotte devant elle. Elle est projetée dans l'air par un réseau de faisceaux qui se croisent, ce qui permet d'en faire le tour et de voir le personnage sous un autre angle, exactement comme on tournerait autour d'une statue. L'œuvre est un clin d'œil à cinq siècles de peinture : les artistes ont passé leur temps à simuler la profondeur sur une surface plate, avec la perspective puis le clair-obscur. Ici la profondeur est réelle, et c'est le cadre qui devient décoratif."
  ],
  'cinetique' => [
    'nom'   => "Sculpture cinétique de lumière",
    'annee' => '2028',
    'texte' => "Plusieurs centaines de fils lumineux suspendus au plafond, qui montent et descendent chacun avec un léger décalage sur son voisin. Pris un par un, les mouvements sont minuscules. Vus de loin, ils composent une vague qui traverse toute la salle. L'œuvre se rattache à l'art cinétique des années 1950 et 1960, celui de Calder ou de Soto, qui avait déjà compris qu'un objet en mouvement se regarde autrement qu'un objet fixe. La différence tient au rythme : il est si lent qu'un visiteur pressé ne verra qu'un rideau immobile. Il faut s'arrêter une minute pour que la vague apparaisse."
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
<div id="scene3d" aria-label="Galerie d'art du futur en 3D"></div>

<!-- Le menu latéral : il liste les œuvres, et il marche même sans la 3D -->
<aside id="tiroir" class="tiroir" aria-label="Liste des œuvres de la salle">
  <h2>Les œuvres</h2>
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
  <span>Œuvres</span> <span id="chevron" aria-hidden="true">&rsaquo;</span>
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
