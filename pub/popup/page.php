<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="UTF-8">
    <title>Mon application</title>
</head>

<body>

    <div class="container">

        <h1>Présentation des objets</h1>

        <div class="presentation">

            <h2>Bienvenue</h2>

            <p>
               __________________
            </p>

        </div>

        <?php

            require_once "../connect.php";

            $requete = $pdo->prepare("
                SELECT OBJET.titre, OBJET.descriptif,
                    OBJET.x, OBJET.y, IMAGE.chemin
                FROM OBJET
                INNER JOIN IMAGE
                ON OBJET.idImage = IMAGE.idImage");

            $requete->execute();

            $resultat = $requete->fetchAll(PDO::FETCH_ASSOC);

        ?>

        <div class="objets">

            <h2>Liste des objets</h2>

            <?php

            foreach ($resultat as $objet) {

                echo "<div>";

                echo "<h3>" .
                htmlspecialchars($objet['titre']) .
                "</h3>";

                echo "<p>" .
                htmlspecialchars($objet['descriptif']) .
                "</p>";

                echo "<p>Position X : " . $objet['x'] . "</p>";

                echo "<p>Position Y : " . $objet['y'] . "</p>";

                echo "<img src='" .
                htmlspecialchars($objet['chemin']) .
                "' width='150'>";

                echo "</div>";

            }

            ?>

        </div>

    </div>

</body>
</html>

