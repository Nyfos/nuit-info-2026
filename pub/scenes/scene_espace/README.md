# Salle de l'Espace — Musée 2046

Salle de musée en 3D (Three.js), construite sur le même modèle que les salles
Transports, Vêtements et Œuvres d'art : même menu latéral, même étiquette de
survol, même fiche au clic, même caméra qui se rapproche de l'objet.

## Arborescence

    espace/
      principal.php     les données de la salle + la structure de la page
      css/salle.css     le menu, l'étiquette de survol, la fenêtre d'info
      js/salle.js       toute la scène 3D
      index.html        copie statique, générée depuis le PHP, pour tester sans PHP

Sur le serveur, c'est `principal.php` la vraie page. `index.html` est produit par :

    php principal.php > index.html

## L'ambiance

Ce n'est plus une salle fermée mais une coupole d'observation en orbite. La
paroi fait le tour du visiteur sauf devant, où une grande baie vitrée donne
sur la Terre. Le ciel est un champ de 4 000 étoiles, la Terre tourne
lentement sur elle-même, et on distingue les lumières des villes sur sa face
nuit. Le Soleil est hors champ, en haut à gauche : il éclaire la face du
globe que l'on regarde.

La Terre n'est pas une image téléchargée : sa texture est peinte au canvas
dans `js/salle.js` (océans, continents, calottes, nuages, puis une seconde
image pour les lumières des villes). C'est la même méthode que pour les
panneaux solaires et l'intérieur de la ville cylindrique.

## Les six maquettes

| clé | maquette | animation permanente | au survol |
|---|---|---|---|
| hotel | Hôtel spatial | la roue tourne, hublots allumés | la navette vient s'amarrer au moyeu |
| vaisseau | Vaisseau interstellaire | roule doucement, bandes lumineuses | les tuyères s'allongent, il met les gaz |
| ascenseur | Ascenseur spatial | les roues d'habitation tournent, la cabine monte le long du câble | la cabine monte plus vite |
| ville | Ville dans l'espace | le cylindre tourne sur son axe | l'intérieur s'éclaire et la rotation s'accélère |
| centrale | Centrale solaire | le disque pivote face au Soleil | le faisceau vers la Terre devient visible |
| mine | Mine sur astéroïde | la foreuse descend, la poussière vole, deux robots tournent autour | tout s'accélère |

## Les animations qui changent de vitesse

Quatre maquettes accélèrent au survol. Elles accumulent leur propre temps :

    horloge += ecart * (0.35 + f * 0.9);

au lieu d'écrire `Math.sin(t * vitesse)`. Sinon, au moment où la souris arrive
sur l'objet, le sinus repartirait d'un autre endroit et l'animation sauterait,
puis sauterait encore au départ de la souris.

## Modifier le contenu

Les noms, années et textes sont dans le tableau `$objets` en haut de
`principal.php`.

## Déplacer ou ajouter une maquette

Dans `js/salle.js`, partie 7, le tableau `EXPOSITION` donne pour chaque
maquette sa position, sa rotation et sa taille. Le plancher fait 12 m sur
12 m, la baie vitrée est en `z = -3,1`, la caméra est à `z = 7,8`.
Pour ajouter une maquette : une fonction `creerXxx()` en partie 6, une ligne
dans `EXPOSITION`, un `socle()` dessous, et une entrée du même nom de clé
dans `$objets` côté PHP.

## Deux pièges rencontrés, à connaître si tu touches à la salle

La coupole est une portion de sphère et de cylindre. Les angles ne se
comptent pas pareil dans les deux : pour un cylindre l'angle 0 pointe vers
`+z`, pour une sphère vers `-x`. D'où les deux constantes
`PAROI_DEBUT_CYLINDRE` et `PAROI_DEBUT_SPHERE`, qui placent l'ouverture
du même côté, face à la Terre.

La Terre est bien plus loin que la portée du calcul des ombres. Si on la
laisse recevoir les ombres, le moteur la considère comme entièrement dans
l'ombre et elle apparaît toute noire. C'est pourquoi `terre`, `atmosphere`,
les étoiles et la vitre sont retirés du calcul en partie 7.

## À faire ensuite

- écrire les vrais textes des six fiches
- relier le retour au livre de l'application
- vérifier la fluidité sur un portable moins puissant (les 4 000 étoiles et
  la sphère de la Terre sont ce qu'il y a de plus lourd)
