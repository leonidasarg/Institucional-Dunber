// Medición: Google Analytics 4 y píxel de Meta, cargados directo desde el sitio
// (no hace falta configurarlos en Google Tag Manager; si se agregan ahí también, se cuentan doble).
// Además cada evento se empuja al dataLayer, por si se quiere usar en GTM (GTM-N5RD3JXP).
//   page_view      → cada página que se ve (también al navegar dentro del sitio)
//   generate_lead  → formulario de contacto enviado (abre WhatsApp)     · Meta: Lead
//   contact        → clic en un enlace de WhatsApp                       · Meta: Contact
//   click_tienda   → clic hacia la tienda online                         · Meta: ClickTienda (personalizado)

export const GA4_ID = 'G-97WCC1EX10';
export const META_PIXEL_ID = '1201007045611679';

const META_EVENTS = { generate_lead: 'Lead', contact: 'Contact' };

let started = false;

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

// Deja las colas de gtag y fbq listas al momento (los eventos se guardan) y pide los
// scripts recién cuando la página terminó de cargar, para no competir con lo que se ve primero.
export function startAnalytics() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const w = window;

  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() { w.dataLayer.push(arguments); };
  w.gtag('js', new Date());
  // Las vistas de página las manda el sitio en cada cambio de pantalla
  w.gtag('config', GA4_ID, { send_page_view: false });

  if (!w.fbq) {
    const n = (w.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
  }
  w.fbq('init', META_PIXEL_ID);

  const load = () => {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
  };
  if (document.readyState === 'complete') load();
  else w.addEventListener('load', load, { once: true });
}

export function track(event, params = {}) {
  startAnalytics();
  const w = window;
  w.dataLayer.push({ event, ...params });
  w.gtag('event', event, params);
  if (event === 'page_view') w.fbq('track', 'PageView');
  else if (META_EVENTS[event]) w.fbq('track', META_EVENTS[event], params);
  else if (event === 'click_tienda') w.fbq('trackCustom', 'ClickTienda', params);
}
