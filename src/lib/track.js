// Eventos para Google Tag Manager (GTM-N5RD3JXP). GA4 y el píxel de Meta se configuran
// dentro de GTM y se disparan con estos eventos del dataLayer:
//   page_view      → cada cambio de página del SPA (page_path, page_title, page_location)
//   generate_lead  → formulario de contacto enviado (abre WhatsApp)
//   contact        → clic en un enlace de WhatsApp (link_location dice cuál)
export function track(event, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
