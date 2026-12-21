// Datos de contacto y enlaces del sitio.

export const SITE = {
  name: 'Dunber S.A.',
  // WhatsApp en formato internacional, sin + ni espacios
  whatsapp: '5493826401559',
  whatsappDisplay: '+54 9 3826 40-1559',
  email: 'hola@dunber.com.ar',
  // Donde se guardan las consultas del formulario (CRM). Vacío = solo WhatsApp.
  crmLeadUrl: 'https://crm.dunber.com.ar/api/lead',
  storeUrl: 'https://dunberbebidas.com.ar',
  storeDisplay: 'dunberbebidas.com.ar',
  instagram: '',
  facebook: '',
};

export const waLink = (text = 'Hola Dunber, quiero hacer una consulta.') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Posiciones en % sobre la imagen del mapa (public/img/mapa-la-rioja.png)
export const DEPOSITS = [
  {
    id: 'villa-union',
    name: 'Villa Unión',
    dept: 'Depto. Felipe Varela',
    zone: 'Oeste riojano y zona del Talampaya',
    x: 33.4,
    y: 32.9,
  },
  {
    id: 'chamical',
    name: 'Chamical',
    dept: 'Depto. Chamical',
    zone: 'Llanos centrales',
    x: 79.1,
    y: 56.2,
  },
  {
    id: 'milagro',
    name: 'Milagro',
    dept: 'Depto. Gral. Ortiz de Ocampo',
    zone: 'Llanos del este',
    x: 86.8,
    y: 70.6,
  },
  {
    id: 'chepes',
    name: 'Chepes',
    dept: 'Depto. Rosario Vera Peñaloza',
    zone: 'Llanos del sur',
    x: 72.2,
    y: 78.1,
  },
];
