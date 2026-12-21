import { useEffect, useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import { track } from './lib/track.js';

const TITLES = {
  '/': 'Dunber S.A. | Distribuidora de bebidas de La Rioja · Distribuidor oficial Coca-Cola',
  '/nosotros': 'Nosotros | Dunber S.A., distribuidora de bebidas de La Rioja',
  '/compra-online': 'Compra online | Dunber S.A.',
  '/contacto': 'Contacto | Dunber S.A.',
};

function ScrollManager() {
  const { pathname, hash } = useLocation();
  // useLayoutEffect: el scroll se ajusta en el mismo cuadro en que cambia la página,
  // así la transición entre páginas captura la vista nueva ya en su posición.
  useLayoutEffect(() => {
    document.title = TITLES[pathname] || TITLES['/'];
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `https://dunber.com.ar${TITLES[pathname] ? pathname : '/'}`;
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'instant' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

// Medición (GTM → GA4 y píxel de Meta): una vista de página por cada pantalla del SPA,
// y los clics a WhatsApp y a la tienda online desde cualquier parte del sitio.
function Analytics() {
  const { pathname } = useLocation();
  useEffect(() => {
    track('page_view', {
      page_path: pathname,
      page_title: TITLES[pathname] || TITLES['/'],
      page_location: window.location.href,
    });
  }, [pathname]);

  useEffect(() => {
    const onClick = (ev) => {
      const a = ev.target.closest?.('a[href]');
      if (!a) return;
      const where = a.closest('[class]')?.className?.toString().split(' ')[0] || '';
      if (a.hostname === 'wa.me') track('contact', { method: 'whatsapp', link_location: where });
      else if (a.hostname.endsWith('dunberbebidas.com.ar')) track('click_tienda', { link_url: a.href, link_location: where });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}

export default function App() {
  return (
    <>
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <ScrollManager />
      <Analytics />
      <Header />
      <main id="contenido">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
