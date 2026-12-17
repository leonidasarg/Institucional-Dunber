<?php
/**
 * Recibe los formularios de la web: guarda el lead en MySQL y avisa por mail.
 * POST /api/lead.php con JSON { origen, nombre, negocio, tipo, localidad, telefono, email, mensaje, website }
 * ("website" es un campo trampa invisible: si viene completo es un bot).
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'Método no permitido']);
}

// --- Configuración (fuera de la raíz pública si es posible) ---
$config = null;
foreach ([
    getenv('DUNBER_LEADS_CONFIG') ?: null,
    dirname(__DIR__, 2) . '/dunber-leads-config.php',
    __DIR__ . '/config.php',
] as $path) {
    if ($path && is_file($path)) {
        $config = require $path;
        break;
    }
}
if (!is_array($config)) {
    error_log('[leads] Falta el archivo de configuración');
    respond(500, ['ok' => false, 'error' => 'Servicio no configurado']);
}

// --- Datos recibidos ---
$raw = file_get_contents('php://input', false, null, 0, 20000);
$in = json_decode($raw ?: '', true);
if (!is_array($in)) {
    $in = $_POST; // por si llega como formulario clásico
}

// Bot: se responde OK sin guardar nada
if (!empty($in['website'])) {
    respond(200, ['ok' => true]);
}

$clean = static function ($v, int $max): string {
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
};

$lead = [
    'origen'    => in_array($in['origen'] ?? '', ['contacto', 'inicio'], true) ? $in['origen'] : 'contacto',
    'nombre'    => $clean($in['nombre'] ?? '', 120),
    'negocio'   => $clean($in['negocio'] ?? '', 150),
    'tipo'      => $clean($in['tipo'] ?? '', 40),
    'localidad' => $clean($in['localidad'] ?? '', 100),
    'telefono'  => $clean($in['telefono'] ?? '', 40),
    'email'     => $clean($in['email'] ?? '', 150),
    'mensaje'   => $clean($in['mensaje'] ?? '', 5000),
];

$errors = [];
if ($lead['nombre'] === '') $errors['nombre'] = 'Escribí tu nombre.';
if (!preg_match('/^[\d\s()+-]{8,}$/', $lead['telefono'])) $errors['telefono'] = 'Ingresá el teléfono con código de área.';
if ($lead['email'] !== '' && !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Revisá el email.';
if ($lead['mensaje'] === '') $errors['mensaje'] = 'Escribí tu consulta.';
if ($lead['origen'] === 'contacto') {
    if ($lead['tipo'] === '') $errors['tipo'] = 'Elegí qué tipo de negocio tenés.';
    if ($lead['localidad'] === '') $errors['localidad'] = 'Contanos en qué localidad está tu negocio.';
}
if ($errors) {
    respond(422, ['ok' => false, 'errors' => $errors]);
}

$ip = $clean($_SERVER['REMOTE_ADDR'] ?? '', 45);
$ua = $clean($_SERVER['HTTP_USER_AGENT'] ?? '', 255);
$pagina = $clean($_SERVER['HTTP_REFERER'] ?? '', 255);

// --- Base de datos ---
try {
    $dsn = $config['dsn'] ?? sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $config['db_host'], $config['db_name']);
    $pdo = new PDO($dsn, $config['db_user'] ?? null, $config['db_pass'] ?? null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    // Límite de envíos por IP
    $limit = (int) ($config['rate_limit'] ?? 5);
    $since = date('Y-m-d H:i:s', time() - 600);
    $q = $pdo->prepare('SELECT COUNT(*) FROM leads WHERE ip = ? AND creado >= ?');
    $q->execute([$ip, $since]);
    if ((int) $q->fetchColumn() >= $limit) {
        respond(429, ['ok' => false, 'error' => 'Recibimos varias consultas seguidas. Probá de nuevo en unos minutos.']);
    }

    $ins = $pdo->prepare(
        'INSERT INTO leads (creado, origen, nombre, negocio, tipo, localidad, telefono, email, mensaje, pagina, ip, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $nullable = static fn(string $v) => $v === '' ? null : $v;
    $ins->execute([
        date('Y-m-d H:i:s'),
        $lead['origen'],
        $lead['nombre'],
        $nullable($lead['negocio']),
        $nullable($lead['tipo']),
        $nullable($lead['localidad']),
        $lead['telefono'],
        $nullable($lead['email']),
        $lead['mensaje'],
        $nullable($pagina),
        $nullable($ip),
        $nullable($ua),
    ]);
    $id = (int) $pdo->lastInsertId();
} catch (Throwable $e) {
    error_log('[leads] Error de base de datos: ' . $e->getMessage());
    respond(500, ['ok' => false, 'error' => 'No pudimos guardar la consulta']);
}

// --- Aviso por mail ---
$to = array_filter((array) ($config['mail_to'] ?? []), static fn($m) => filter_var($m, FILTER_VALIDATE_EMAIL));
$sent = false;
if ($to) {
    $rows = [
        'Nombre' => $lead['nombre'],
        'Negocio' => $lead['negocio'],
        'Tipo de cliente' => $lead['tipo'],
        'Localidad' => $lead['localidad'],
        'Teléfono' => $lead['telefono'],
        'Email' => $lead['email'],
        'Consulta' => $lead['mensaje'],
        'Formulario' => $lead['origen'] === 'inicio' ? 'Inicio' : 'Contacto',
    ];
    $body = "Nuevo contacto desde la web (lead #$id)\n\n";
    foreach ($rows as $k => $v) {
        if ($v !== '') $body .= "$k: $v\n";
    }
    $digits = preg_replace('/\D/', '', $lead['telefono']);
    $body .= "\nResponder por WhatsApp: https://wa.me/" . (str_starts_with($digits, '54') ? $digits : '549' . ltrim($digits, '0')) . "\n";

    $encode = static fn(string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
    $subject = $encode('Nuevo lead web: ' . $lead['nombre'] . ($lead['localidad'] ? ' (' . $lead['localidad'] . ')' : ''));
    $from = $config['mail_from'] ?? 'info@dunber.com.ar';
    $headers = [
        'From: ' . $encode($config['mail_from_name'] ?? 'Web Dunber') . " <$from>",
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];
    if ($lead['email'] !== '') {
        $headers[] = 'Reply-To: ' . $lead['email'];
    }
    $sent = @mail(implode(', ', $to), $subject, $body, implode("\r\n", $headers), '-f' . $from);
    if (!$sent) {
        // Algunos servidores (IIS) no aceptan el parámetro -f
        $sent = @mail(implode(', ', $to), $subject, $body, implode("\r\n", $headers));
    }
    if ($sent) {
        try {
            $pdo->prepare('UPDATE leads SET mail_enviado = 1 WHERE id = ?')->execute([$id]);
        } catch (Throwable $e) {
            error_log('[leads] ' . $e->getMessage());
        }
    } else {
        error_log("[leads] No salió el mail del lead #$id");
    }
}

respond(200, ['ok' => true, 'id' => $id]);
