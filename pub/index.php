<?php
require "../connect.php";

$page = filter_input(INPUT_GET, "page", FILTER_VALIDATE_INT, ["options" => ["min_range" => 1, "max_range" => 1000000]]) ?: 1;
$sens = $_GET["sens"] ?? "";

$gauche = ($page % 2 == 0) ? $page - 1 : $page;
$droite = $gauche + 1;

if ($sens == "suivant" && $gauche > 1)
{
    $cache = $gauche - 2;
    $recto = $gauche - 1;
    $verso = $gauche;
    $cotecache = "pagegauche";
    $coterecto = "pagedroite";
}
elseif ($sens == "precedent")
{
    $cache = $gauche + 3;
    $recto = $gauche + 2;
    $verso = $droite;
    $cotecache = "pagedroite";
    $coterecto = "pagegauche";
}
else
{
    $sens = "";
}

$sql1 = "SELECT page_numseq, page_libelle, page_corps, IMAGE.chemin AS chemin, lien
FROM PAGE
LEFT JOIN IMAGE
ON PAGE.idImage = IMAGE.idImage
WHERE page_numseq BETWEEN ? - 2 AND ? + 3";

$sql2 = "SELECT MAX(page_numseq)
FROM PAGE";

$pages = [];
$dernier = 0;
$message = "";

try
{
    $requete = $pdo -> prepare($sql1);
    $requete -> execute([$gauche, $gauche]);
    $pages = $requete -> fetchAll(PDO::FETCH_UNIQUE | PDO::FETCH_ASSOC);

    $requete = $pdo -> prepare($sql2);
    $requete -> execute();
    $dernier = (int) $requete -> fetchColumn();
}
catch (PDOException $PDOexc)
{
    $message = $PDOexc -> getMessage();
}

$pdo = null;

function echapper($texte)
{
    return htmlspecialchars((string) $texte, ENT_QUOTES | ENT_XML1, "UTF-8");
}

echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="fr" xml:lang="fr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Livre</title>
<style>
html {
    scrollbar-gutter: stable;
}

body {
    font-family: sans-serif;
    padding: 1em;
    background: #0C0F20;
}

h2 {
    margin-top: 0;
}

img {
    width: 100%;
}

div#reliure {
    position: relative;
    width: 70em;
    margin: 0 auto;
    perspective: 150em;
}

table#livre {
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    border: 18px solid maroon;
    border-radius: 14px;
    background-color: maroon;
    box-shadow: 0 12px 25px dimgray;
}

table#livre td#pagegauche,
table#livre td#pagedroite {
    box-sizing: border-box;
    height: 50em;
}

table#livre td#pagegauche,
table#livre td#pagedroite,
div.pagegauche,
div.pagedroite {
    padding: 1.5em 2em;
    vertical-align: top;
    font-family: Georgia, serif;
    color: black;
    border: none;
    border-bottom: 6px double tan;
}

table#livre td#pagegauche,
div.pagegauche {
    background: linear-gradient(to right, ivory 80%, beige 92%, tan);
    border-left: 6px double tan;
    border-radius: 8px 0 0 12px;
}

table#livre td#pagedroite,
div.pagedroite {
    background: linear-gradient(to left, ivory 80%, beige 92%, tan);
    border-left: 1px solid dimgray;
    border-right: 6px double tan;
    border-radius: 0 8px 12px 0;
}

div#cache,
div#feuille {
    position: absolute;
    top: 18px;
    bottom: 18px;
    width: calc(50% - 18px);
    animation: 1.2s ease-in-out forwards disparaitre;
}

div#feuille {
    z-index: 1;
    transform-style: preserve-3d;
    animation-name: tourner;
}

div#cache div,
div#feuille div {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
}

div#feuille div.verso {
    transform: rotateY(180deg);
}

div.suivant div#cache,
div.precedent div#feuille {
    left: 18px;
}

div.suivant div#feuille,
div.precedent div#cache {
    left: 50%;
}

div.suivant div#feuille {
    transform-origin: left;
    --angle: -180deg;
}

div.precedent div#feuille {
    transform-origin: right;
    --angle: 180deg;
}

@keyframes tourner {
    to {
        transform: rotateY(var(--angle));
        visibility: hidden;
    }
}

@keyframes disparaitre {
    to {
        visibility: hidden;
    }
}
</style>
</head>
<body>
<header>
<?php if ($message != ""): ?>
<p><?php echo echapper($message) ?></p>
<?php endif ?>
</header>

<main>
<div id="reliure" class="<?php echo $sens ?>">
<table width="100%" border="1" id="livre">
<tr>
<td id="pagegauche">
<h2><?php echo echapper($pages[$gauche]["page_libelle"] ?? "") ?></h2>
<?php if (!empty($pages[$gauche]["chemin"])): ?>
<p><img src="<?php echo echapper($pages[$gauche]["chemin"]) ?>" alt="" /></p>
<?php endif ?>
<?php if (!empty($pages[$gauche]["lien"])): ?>
<p><a href="<?php echo echapper($pages[$gauche]["lien"]) ?>">Accéder à la scène</a></p>
<?php endif ?>
<?php if ($gauche > 1): ?>
<p><a href="?page=<?php echo $gauche - 2 ?>&amp;sens=precedent">Page précédente</a></p>
<?php endif ?>
</td>
<td id="pagedroite">
<h2><?php echo echapper($pages[$droite]["page_libelle"] ?? "") ?></h2>
<?php if (!empty($pages[$droite]["chemin"])): ?>
<p><img src="<?php echo echapper($pages[$droite]["chemin"]) ?>" alt="" /></p>
<?php endif ?>
<?php if (!empty($pages[$droite]["lien"])): ?>
<p><a href="<?php echo echapper($pages[$droite]["lien"]) ?>">Accéder à la scène</a></p>
<?php endif ?>
<?php if ($droite < $dernier): ?>
<p><a href="?page=<?php echo $gauche + 2 ?>&amp;sens=suivant">Page suivante</a></p>
<?php endif ?>
</td>
</tr>
</table>

<?php if ($sens != ""): ?>
<div id="cache">
<div class="<?php echo $cotecache ?>">
<h2><?php echo echapper($pages[$cache]["page_libelle"] ?? "") ?></h2>
<?php if (!empty($pages[$cache]["chemin"])): ?>
<p><img src="<?php echo echapper($pages[$cache]["chemin"]) ?>" alt="" /></p>
<?php endif ?>
<?php if (!empty($pages[$cache]["lien"])): ?>
<p><a href="<?php echo echapper($pages[$cache]["lien"]) ?>">Accéder à la scène</a></p>
<?php endif ?>
</div>
</div>
<div id="feuille">
<div class="<?php echo $coterecto ?>">
<h2><?php echo echapper($pages[$recto]["page_libelle"] ?? "") ?></h2>
<?php if (!empty($pages[$recto]["chemin"])): ?>
<p><img src="<?php echo echapper($pages[$recto]["chemin"]) ?>" alt="" /></p>
<?php endif ?>
<?php if (!empty($pages[$recto]["lien"])): ?>
<p><a href="<?php echo echapper($pages[$recto]["lien"]) ?>">Accéder à la scène</a></p>
<?php endif ?>
</div>
<div class="<?php echo $cotecache ?> verso">
<h2><?php echo echapper($pages[$verso]["page_libelle"] ?? "") ?></h2>
<?php if (!empty($pages[$verso]["chemin"])): ?>
<p><img src="<?php echo echapper($pages[$verso]["chemin"]) ?>" alt="" /></p>
<?php endif ?>
<?php if (!empty($pages[$verso]["lien"])): ?>
<p><a href="<?php echo echapper($pages[$verso]["lien"]) ?>">Accéder à la scène</a></p>
<?php endif ?>
</div>
</div>
<?php endif ?>
</div>
</main>
</body>
</html>
