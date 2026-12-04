# Salle des Transports — Musée 2046

Salle de musée en 3D (Three.js), construite sur le même modèle que la salle
« Vêtements et mode », mais avec le code séparé en trois fichiers.

## Arborescence

    transports/
      principal.php     les données de la salle + la structure de la page
      css/salle.css     le menu, l'étiquette de survol, la fenêtre d'info
      js/salle.js       toute la scène 3D
      index.html        copie statique, générée depuis le PHP, pour tester sans serveur PHP

Sur le serveur, c'est `principal.php` qui est la vraie page. `index.html` sert
seulement à regarder le rendu ; il est produit par :

    php principal.php > index.html

## Ce que fait la salle

- une salle sombre avec verrière sur la ville, bandeaux lumineux au plafond
  et un bassin au sol pour la navette sous-marine ;
- sept véhicules exposés, chacun avec une animation qui tourne en permanence ;
- au survol de la souris : l'objet s'éclaire, son animation s'amplifie et son
  nom s'affiche près du curseur ;
- au clic : la caméra se rapproche de l'objet et sa fiche s'ouvre en bas à droite ;
- un menu latéral qui liste les objets et qui reste utilisable même si la 3D
  ne se lance pas.

## Les sept véhicules

| clé | objet | animation permanente | au survol |
|---|---|---|---|
| maglev | Train Maglev | lévite au-dessus du rail | avance et la bande bleue s'allume |
| volante | Voiture volante | plane, hélice qui tourne, souffle sous les réacteurs | monte plus haut et pique du nez |
| capsule | Capsule individuelle | bandeau lumineux qui pulse | pivote vers le visiteur |
| avion | Avion supersonique | tourne lentement, suspendu au plafond | tuyères plus longues |
| sousmarin | Navette sous-marine | flotte sur l'eau du bassin | s'enfonce et allume ses phares |
| spatial | Capsule de tourisme spatial | tourne sur son berceau | tourne plus vite |
| drone | Drone de livraison | rotors qui tournent, colis qui balance | s'incline et accélère |

## Modifier le contenu

Les textes, les noms et les années sont dans le tableau `$objets` tout en haut
de `principal.php`. Rien d'autre à toucher pour changer ce que lit le visiteur.

## Déplacer ou ajouter un véhicule

Dans `js/salle.js`, partie 7, le tableau `EXPOSITION` donne pour chaque objet
sa position, sa rotation et sa taille :

    { cle: 'maglev', fabrique: creerTrainMaglev, x: 0, y: 1.05, z: -2.2, ry: 0, echelle: 1 }

La salle fait 11 m de large sur 12 m de profondeur. Le mur du fond est en
`z = -3`, la caméra est à `z = 7.2`. Pour ajouter un objet : une fonction
`creerXxx()` en partie 6, une ligne dans `EXPOSITION`, et une entrée du même
nom de clé dans `$objets` côté PHP.

## Plan de js/salle.js

1. Les outils (matériaux, formes, textures dessinées au canvas)
2. Le menu et la fenêtre d'info
3. Le rendu, la caméra, les lumières
4. La salle : sol, murs, verrière, plafond
5. Le décor, non cliquable
6. Les véhicules, une fonction par véhicule
7. La mise en place des véhicules
8. Le survol et le clic (Raycaster)
9. Le déplacement de la caméra
10. La boucle de rendu

## À faire ensuite

- écrire les vrais textes des sept fiches
- relier le bouton de retour au livre de l'application
- vérifier l'affichage sur un écran de portable
