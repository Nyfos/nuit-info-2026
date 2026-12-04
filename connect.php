<?php

require_once "env.php";

try {

    $pdo = new PDO(
        "mysql:host=".DB_HOST.";port=".DB_PORT.";dbname=".DB_NAME.";charset=utf8",
        DB_LOGIN,
        DB_PASS
    );

} catch (PDOException $e) {

    die("Erreur de connexion : " . $e->getMessage());

}

?>
