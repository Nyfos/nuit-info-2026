# Salle des Œuvres d'art — Musée 2046

Salle de musée en 3D (Three.js), construite sur le même modèle que la salle
des Transports et que la salle Vêtements et mode : même menu latéral, même
étiquette de survol, même fiche au clic, même caméra qui se rapproche.

## Arborescence

    oeuvres/
      principal.php     les données de la salle + la structure de la page
      css/salle.css     le menu, l'étiquette de survol, la fenêtre d'info
      js/salle.js       toute la scène 3D
      index.html        copie statique, générée depuis le PHP, pour tester sans PHP

Sur le serveur, c'est `principal.php` la vraie page. `index.html` est produit par :

    php principal.php > index.html

## L'ambiance

Contrairement à la salle des Transports, qui est sombre, celle-ci est une
galerie claire : parquet, murs blanc cassé, verrière zénithale au plafond,
tableaux classiques encadrés aux murs, banc, cordons de velours et socles
blancs avec leur cartel. Les œuvres lumineuses ressortent sur ce fond clair.

## Les six œuvres

| clé | œuvre | animation permanente | au survol |
|---|---|---|---|
| galactique | Boule Galactique | la spirale d'étoiles tourne dans son globe | la galaxie enfle : la taille dépend d'où on la regarde |
| fleur | Fleur lumineuse | pétales fluorescents qui ondulent sur un bassin | les pétales s'ouvrent et montent en intensité |
| vivante | Œuvre vivante et évolutive | les bulles respirent et se déforment | la respiration s'amplifie |
| mainIA | Sculpture animée par l'IA | les doigts se plient les uns après les autres | la main s'anime plus vite et se tourne vers le visiteur |
| hologramme | Tableau holographique (mur de gauche) | la figure tourne, scintille, cercles de projection | elle sort davantage du cadre |
| cinetique | Sculpture cinétique de lumière | les fils ondulent comme une vague | la vague devient plus ample |

La Boule Galactique reprend l'idée notée sur la carte du tableau : montrer que
la taille est subjective. D'où elle est, l'étoile est immense ; à l'échelle de
l'univers, c'est un grain de sable. C'est pour ça que la sphère grossit quand
on s'en approche à la souris.

## Pourquoi on accumule le temps dans les animations

Deux œuvres changent de vitesse au survol : la main et la fleur. Si on
écrivait `Math.sin(t * vitesse)` avec une vitesse qui change, le sinus
repartirait d'un autre endroit au moment précis où la souris arrive sur
l'œuvre, et l'animation sauterait — puis sauterait encore au moment où la
souris s'en va. On compte donc le temps nous-mêmes :

    horloge += ecart * (0.8 + f * 1.4);

`ecart` est le temps écoulé depuis l'image précédente. La vitesse peut
changer quand elle veut, l'horloge, elle, avance toujours sans à-coup.

## Modifier le contenu

Les noms, années et textes sont dans le tableau `$objets` en haut de
`principal.php`. Rien d'autre à toucher pour changer ce que lit le visiteur.

## Déplacer ou ajouter une œuvre

Dans `js/salle.js`, partie 7, le tableau `EXPOSITION` donne pour chaque œuvre
sa position, sa rotation et sa taille. La salle fait 11 m de large sur 12 m de
profondeur, le mur du fond est en `z = -3`, la caméra est à `z = 7.2`.
Pour ajouter une œuvre : une fonction `creerXxx()` en partie 6, une ligne dans
`EXPOSITION`, et une entrée du même nom de clé dans `$objets` côté PHP.

## Plan de js/salle.js

1. Les outils (matériaux, formes, textures dessinées au canvas)
2. Le menu et la fenêtre d'info
3. Le rendu, la caméra, les lumières
4. La salle : sol, murs, verrière zénithale
5. Le décor, non cliquable
6. Les œuvres, une fonction par œuvre
7. La mise en place des œuvres
8. Le survol et le clic (Raycaster)
9. Le déplacement de la caméra
10. La boucle de rendu

## À faire ensuite

- écrire les vrais textes des six fiches
- relier le retour au livre de l'application
- vérifier la fluidité sur un portable moins puissant (le nuage d'étoiles
  compte 2400 points, c'est le plus lourd de la salle)
