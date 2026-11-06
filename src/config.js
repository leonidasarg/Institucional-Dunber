// Datos de contacto y enlaces del sitio.
// TODO Dunber: reemplazar los valores marcados como PENDIENTE por los reales.

export const SITE = {
  name: 'Dunber S.A.',
  // PENDIENTE: número de WhatsApp en formato internacional, sin + ni espacios (ej: 5493804123456)
  whatsapp: '5493800000000',
  whatsappDisplay: '+54 9 380 000-0000',
  // PENDIENTE: casilla donde llegan las consultas del formulario
  email: 'contacto@dunber.com.ar',
  // PENDIENTE: dirección de la tienda online donde se hacen los pedidos
  storeUrl: '',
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
