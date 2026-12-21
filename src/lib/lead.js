// Envía cada consulta del formulario al CRM (crm.dunber.com.ar/api/lead) para que quede cargada
// como "consulta nueva", además de abrir WhatsApp. Si el CRM no responde, WhatsApp se abre igual.
import { SITE } from '../config.js';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
const STORE = 'dunber_utm';

// Guarda la campaña con la que llegó la persona (los utm_ de la primera página que abrió),
// porque después navega dentro del sitio y los parámetros se pierden.
export function rememberCampaign() {
  try {
    const q = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries(UTM_KEYS.map((k) => [k, q.get(k) || '']).filter(([, v]) => v));
    if (Object.keys(utm).length) sessionStorage.setItem(STORE, JSON.stringify(utm));
    if (!sessionStorage.getItem(`${STORE}_ref`)) sessionStorage.setItem(`${STORE}_ref`, document.referrer || '-');
  } catch {
    /* sessionStorage bloqueado: se manda sin campaña */
  }
}

function campaign() {
  try {
    const utm = JSON.parse(sessionStorage.getItem(STORE) || '{}');
    const ref = sessionStorage.getItem(`${STORE}_ref`);
    return { ...utm, referrer: ref && ref !== '-' ? ref : '' };
  } catch {
    return {};
  }
}

/**
 * Manda la consulta al CRM. Va como formulario (no JSON) para que el navegador no tenga que pedir
 * permiso antes, y con keepalive para que llegue aunque enseguida se abra WhatsApp en la misma pestaña.
 * Devuelve true si el CRM la guardó.
 */
export async function sendLead(data) {
  if (!SITE.crmLeadUrl) return false;
  const body = new URLSearchParams({ ...campaign(), ...data, pagina: window.location.pathname });
  try {
    const res = await fetch(SITE.crmLeadUrl, { method: 'POST', body, mode: 'cors', keepalive: true });
    return res.ok;
  } catch {
    return false;
  }
}
