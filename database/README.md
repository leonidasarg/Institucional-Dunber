# Leads de la web: base de datos y avisos por mail

Cada consulta de los formularios (Inicio y Contacto) va a `/api/lead.php`, que:

1. valida los datos y descarta bots (campo trampa + máximo 5 envíos por IP cada 10 minutos),
2. la guarda en la tabla `leads` de MySQL,
3. manda un mail con los datos y un link directo a WhatsApp a las casillas configuradas.

Si el servidor no responde, el formulario abre WhatsApp con la consulta cargada, así no se pierde nada.

## Puesta en marcha en DonWeb (una sola vez)

1. **Crear la base:** panel de DonWeb → Hosting → *Bases de datos* → *Nueva base MySQL*.
   Anotá nombre de la base, usuario, contraseña y host (suele ser `localhost`).
2. **Crear la tabla:** abrí *phpMyAdmin* desde el mismo panel, elegí la base, pestaña *SQL*,
   pegá el contenido de [`leads.sql`](leads.sql) y ejecutá.
3. **Casilla remitente:** los avisos salen desde `info@dunber.com.ar` (`mail_from`), que tiene que existir
   en *Correo* de DonWeb: rechaza mails cuyo remitente no exista en el dominio.
   Llegan a info@dunber.com.ar, lsalomon@dunber.com.ar y salomon@asgsa.com.ar (`mail_to`).
4. **Configuración:** copiá [`public/api/config.example.php`](../public/api/config.example.php),
   completá los datos de la base y los mails que reciben los leads, y subilo por el
   *Administrador de archivos* como `dunber-leads-config.php` **una carpeta arriba** de la raíz
   del sitio (fuera de `public_html`/`wwwroot`). Si el panel no deja, subilo como `api/config.php`
   dentro del sitio (está bloqueado para la web por `.htaccess` y `web.config`).
   Este archivo no va a GitHub: tiene la contraseña.
5. **Probar:** mandá una consulta desde dunber.com.ar/contacto, verificá que llegue el mail y que
   aparezca la fila en phpMyAdmin (`SELECT * FROM leads ORDER BY id DESC`).

## Seguimiento

La tabla tiene `estado` (nuevo, contactado, cliente, descartado) y `notas` para que el equipo
comercial marque el avance desde phpMyAdmin. `mail_enviado = 0` indica que el aviso no salió
(revisar la casilla remitente).

Exportar a Excel: phpMyAdmin → tabla `leads` → *Exportar* → CSV.

## Requisitos del hosting

PHP 7.4 o superior con PDO MySQL y `mail()` habilitado (los planes de DonWeb, Linux y Windows, lo traen).
