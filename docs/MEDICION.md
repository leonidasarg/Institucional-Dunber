# Medición y buscadores · dunber.com.ar

El sitio ya carga **Google Tag Manager `GTM-N5RD3JXP`**. GA4 y el píxel de Meta se configuran
dentro de GTM (no hace falta tocar código). El sitio empuja estos eventos al `dataLayer`:

| Evento          | Cuándo                                      | Datos                                         |
|-----------------|---------------------------------------------|-----------------------------------------------|
| `page_view`     | Cada página que se ve (también al navegar)  | `page_path`, `page_title`, `page_location`    |
| `generate_lead` | Se envía el formulario de contacto          | `form`, `tipo_cliente`, `localidad`           |
| `contact`       | Clic en cualquier enlace de WhatsApp        | `method` = whatsapp, `link_location`          |
| `click_tienda`  | Clic hacia dunberbebidas.com.ar             | `link_url`, `link_location`                   |

## 1. Google Analytics 4

1. analytics.google.com → Administrar → Crear propiedad "Dunber S.A." (zona horaria Argentina, moneda ARS) → flujo Web `https://dunber.com.ar`. Copiar el **ID de medición** (`G-XXXXXXX`).
2. En el flujo web → Medición mejorada → desactivar "Cambios de página basados en el historial del navegador" (el sitio ya manda su propio `page_view`).
3. En GTM:
   - Variables → Nueva → Variable de capa de datos: `page_path`, `page_title`, `page_location`, `tipo_cliente`, `localidad`, `link_location`.
   - Activadores → Evento personalizado: `page_view`, `generate_lead`, `contact`, `click_tienda` (uno por cada uno).
   - Etiqueta **Etiqueta de Google** con el ID `G-…`, activador *Initialization - All Pages*, y el parámetro de configuración `send_page_view` = `false`.
   - Etiqueta **GA4 · Evento** `page_view` (activador `page_view`) con parámetros `page_location`, `page_title`.
   - Etiqueta **GA4 · Evento** `generate_lead` (activador `generate_lead`) con `tipo_cliente`, `localidad`.
   - Etiqueta **GA4 · Evento** `contact` y `click_tienda` igual.
4. En GA4 → Administrar → Eventos → marcar `generate_lead` y `contact` como **eventos clave**.

## 2. Píxel de Meta

1. business.facebook.com → Administrador de eventos → Conectar orígenes de datos → Web → crear el píxel "Dunber" y copiar el **ID del píxel**.
2. En GTM, etiqueta **HTML personalizado** "Meta · base" con activador `page_view`:
   ```html
   <script>
   !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
   n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
   n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
   t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
   document,'script','https://connect.facebook.net/en_US/fbevents.js');
   if(!window.__fbInit){fbq('init','ID_DEL_PIXEL');window.__fbInit=true;}
   fbq('track','PageView');
   </script>
   ```
3. Etiqueta HTML "Meta · Lead" con activador `generate_lead`: `<script>fbq('track','Lead');</script>`
4. Etiqueta HTML "Meta · Contact" con activador `contact`: `<script>fbq('track','Contact');</script>`
   (En ambas: Configuración avanzada → Secuenciación → disparar "Meta · base" antes.)
5. En Business Manager → Configuración → Seguridad de la marca → Dominios → agregar `dunber.com.ar` y verificarlo (registro TXT en el DNS de DonWeb).

Probar con **Vista previa** de GTM y con la extensión *Meta Pixel Helper*; después **Enviar/Publicar** el contenedor.

## 3. Google Search Console

1. search.google.com/search-console → Agregar propiedad → **Dominio** → `dunber.com.ar`
   (cubre www, https y todos los subdominios, incluido el CRM, así se puede controlar que no aparezca).
2. Google da un registro **TXT** (`google-site-verification=…`). Cargarlo en DonWeb → DNS de dunber.com.ar → Agregar registro TXT, nombre `@`. Esperar unos minutos y tocar *Verificar*.
3. Sitemaps → enviar `https://dunber.com.ar/sitemap.xml`.
4. Si alguna vez aparece algo de `crm.dunber.com.ar` en Google: Search Console → Eliminaciones → Nueva solicitud → prefijo `https://crm.dunber.com.ar/`.

## 4. Robots

- `dunber.com.ar/robots.txt`: permite todo y declara el sitemap (`public/robots.txt`).
- `crm.dunber.com.ar`: no se indexa. Todas las respuestas llevan `X-Robots-Tag: noindex, nofollow` (`web.config` e `index.php`) y las vistas `<meta name="robots" content="noindex, nofollow">`.
  Su robots.txt **no** bloquea el rastreo a propósito: con `Disallow: /` Google no podría leer el noindex y podría listar la dirección suelta si alguien la enlaza.
  Cada subdominio tiene su propio robots.txt: el del sitio principal no alcanza al CRM.
