<?php

require_once "env.php";

$dsn = sprintf("mysql:host=%s;port=%s;dbname=%s;charset=utf8", DB_HOST, DB_PORT, DB_NAME);

try {

    $pdo = new PDO(
        $dsn,
        DB_LOGIN,
        DB_PASS
    );

} catch (PDOException $e) {

    die("Erreur de connexion : " . $e->getMessage());

}

?>
