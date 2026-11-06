// Metadatos SEO por página. Lo usan dos lados:
//  - vite.config.js, al compilar: genera un HTML estático por ruta (con título, descripción y
//    Open Graph ya escritos, para que WhatsApp/Facebook/Google los lean sin ejecutar JS),
//    más sitemap.xml y robots.txt.
//  - App.jsx, en el navegador: actualiza título y descripción al navegar entre páginas.
// Este archivo no puede importar nada de React ni del navegador.

// Dominio público del sitio, sin barra final. Se puede cambiar sin tocar código con la
// variable de entorno VITE_SITE_URL (por ejemplo en Vercel).
export const SITE_URL = 'https://dunber.com.ar';

export const SITE_NAME = 'Dunber S.A.';
export const OG_IMAGE = '/img/og-dunber.png';
export const OG_IMAGE_ALT = 'Dunber S.A., distribuidora de bebidas de La Rioja y distribuidor oficial de Coca-Cola';

export const PAGES = [
  {
    path: '/',
    title: 'Dunber S.A. | Distribuidora de bebidas de La Rioja · Distribuidor oficial Coca-Cola',
    description:
      'Distribuidora de bebidas de La Rioja y distribuidor oficial de Coca-Cola en el interior provincial. Depósitos en Chepes, Chamical, Villa Unión y Milagro. Llevamos tu pedido a la puerta de tu negocio.',
    ogTitle: 'Dunber S.A. | Distribuidora de bebidas de La Rioja',
    ogDescription:
      'Distribuidor oficial de Coca-Cola en todo el interior riojano. Depósitos en Chepes, Chamical, Villa Unión y Milagro.',
    priority: '1.0',
  },
  {
    path: '/nosotros',
    title: 'Nosotros | Dunber S.A., distribuidora de bebidas de La Rioja',
    description:
      'Conocé a Dunber S.A.: distribuidora riojana y distribuidor oficial de Coca-Cola, con depósitos en Chepes, Chamical, Villa Unión y Milagro para llegar a todo el interior.',
    ogTitle: 'Nosotros | Dunber S.A.',
    ogDescription: 'Somos del interior y trabajamos para el interior: cercanía, cumplimiento y el respaldo de Coca-Cola.',
    priority: '0.8',
  },
  {
    path: '/compra-online',
    title: 'Compra online de bebidas para tu negocio | Dunber S.A.',
    description:
      'Hacé tu pedido de bebidas desde el celular o la computadora en la tienda online de Dunber y recibilo en tu negocio en el interior de La Rioja.',
    ogTitle: 'Compra online | Dunber S.A.',
    ogDescription: 'Pedí tus bebidas cuando quieras desde la tienda online y recibilas en tu negocio.',
    priority: '0.8',
  },
  {
    path: '/contacto',
    title: 'Contacto | Dunber S.A., bebidas en el interior de La Rioja',
    description:
      'Escribinos por WhatsApp o dejanos tu consulta para ser cliente de Dunber S.A. Atendemos comercios de Chepes, Chamical, Villa Unión, Milagro y todo el interior riojano.',
    ogTitle: 'Contacto | Dunber S.A.',
    ogDescription: '¿Tenés un comercio en el interior riojano? Escribinos y empezá a recibir tus bebidas.',
    priority: '0.9',
  },
];

export const NOT_FOUND = {
  title: 'Página no encontrada | Dunber S.A.',
  description: 'La página que buscás no existe. Volvé al inicio de Dunber S.A., distribuidora de bebidas de La Rioja.',
};

export const pageFor = (pathname) => {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PAGES.find((p) => p.path === clean);
};

export const absoluteUrl = (siteUrl, path) => `${siteUrl}${path === '/' ? '/' : path}`;
