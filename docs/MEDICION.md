# Medición y buscadores · dunber.com.ar

**Google Analytics 4 (`G-97WCC1EX10`) y el píxel de Meta (`1201007045611679`) están cargados
directo desde el código** (`src/lib/track.js`). No agregarlos también en Google Tag Manager
(`GTM-N5RD3JXP`), porque se contarían doble. Los IDs se cambian en ese archivo.

| Evento (GA4)    | Píxel de Meta          | Cuándo                                      |
|-----------------|------------------------|---------------------------------------------|
| `page_view`     | `PageView`             | Cada página que se ve (también al navegar)  |
| `generate_lead` | `Lead`                 | Se envía el formulario de contacto          |
| `contact`       | `Contact`              | Clic en cualquier enlace de WhatsApp        |
| `click_tienda`  | `ClickTienda` (custom) | Clic hacia dunberbebidas.com.ar             |

Los mismos eventos se empujan al `dataLayer`, por si se quieren usar en GTM.

## 1. Google Analytics 4

- En el flujo web → Medición mejorada → desactivar "Cambios de página basados en el historial del navegador" (el sitio ya manda su propio `page_view`; si queda activado se cuentan doble).
- Administrar → Eventos → marcar `generate_lead` y `contact` como **eventos clave**.

## 2. Píxel de Meta

- Probar con la extensión *Meta Pixel Helper*.
- Business Manager → Configuración → Seguridad de la marca → Dominios → agregar `dunber.com.ar` y verificarlo (registro TXT o meta tag).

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
