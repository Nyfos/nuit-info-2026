<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" lang="fr" xml:lang="fr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Livre</title>
<style>
body {
    font-family: sans-serif;
    max-width: 60em;
    margin: 0 auto;
    padding: 1em;
}

table#livre {
    width: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    border: 18px solid maroon;
    border-radius: 14px;
    background-color: maroon;
    box-shadow: 0 12px 25px dimgray;
}

table#livre td {
    height: 25em;
    padding: 1.5em 2em;
    vertical-align: top;
    font-family: Georgia, serif;
    color: black;
    background-color: ivory;
    border: none;
}

table#livre td:first-child {
    background-image: linear-gradient(to right, ivory 80%, beige 92%, tan);
    border-left: 6px double tan;
}

table#livre td:last-child {
    background-image: linear-gradient(to left, ivory 80%, beige 92%, tan);
    border-left: 1px solid dimgray;
    border-right: 6px double tan;
}

table#livre tr:last-of-type td {
    border-bottom: 6px double tan;
}

table#livre tr:first-of-type td:first-child {
    border-top-left-radius: 8px;
}

table#livre tr:first-of-type td:last-child {
    border-top-right-radius: 8px;
}

table#livre tr:last-of-type td:first-child {
    border-bottom-left-radius: 12px;
}

table#livre tr:last-of-type td:last-child {
    border-bottom-right-radius: 12px;
}
</style>
</head>
<body>
<header>
<!--
<nav>
<ul>
<li></li>
<li></li>
<li></li>
</ul>
</nav>
-->
</header>

<main>
<table width="100%" border="1" id="livre">
<tr>
<td>
TEST
</td>

<td>
TEST2
</td>
</tr>

<tr>
<td>
TEST3
</td>
<td>
TEST4
</td>
</tr>
</table>
</main>

<footer>
<p></p>
</footer>
</body>
</html>
