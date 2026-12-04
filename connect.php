
<?php

$host = "192.168.1.40";
$dbname = "nuitinfo";
$login = "root";
$password = 'TON_MOT_DE_PASSE';

try {

    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8",
        $login,
        $password
    );

} catch (PDOException $e) {

    die("Erreur de connexion : " . $e->getMessage());

}

?>
