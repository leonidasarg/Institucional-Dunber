<?php
// Copiá este archivo como "dunber-leads-config.php" y subilo UNA CARPETA ARRIBA de la raíz
// del sitio (fuera de public_html / wwwroot), para que no se pierda en cada publicación
// y no quede expuesto en la web. Si el hosting no lo permite, subilo como api/config.php.
// Nunca lo subas a GitHub: tiene la contraseña de la base.

return [
    // Datos que da DonWeb al crear la base MySQL (Ferozo/panel → Bases de datos)
    'db_host' => 'localhost',
    'db_name' => 'NOMBRE_DE_LA_BASE',
    'db_user' => 'USUARIO_DE_LA_BASE',
    'db_pass' => 'CONTRASEÑA_DE_LA_BASE',

    // Quiénes reciben el aviso de cada lead nuevo
    'mail_to' => [
        'info@dunber.com.ar',
        'lsalomon@dunber.com.ar',
        'salomon@asgsa.com.ar',
    ],

    // Remitente: tiene que ser una casilla que exista en el dominio, si no DonWeb lo rechaza
    'mail_from' => 'info@dunber.com.ar',
    'mail_from_name' => 'Web Dunber',

    // Máximo de envíos por IP cada 10 minutos (anti-spam)
    'rate_limit' => 5,
];
