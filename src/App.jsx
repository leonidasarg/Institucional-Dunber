import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import Home from './pages/Home.jsx';
import Nosotros from './pages/Nosotros.jsx';
import CompraOnline from './pages/CompraOnline.jsx';
import Contacto from './pages/Contacto.jsx';
import NotFound from './pages/NotFound.jsx';
import { pageFor, NOT_FOUND } from './seo.js';

// Mantiene título, descripción, canonical y robots al navegar sin recargar la página.
function setHead(page) {
  const meta = page || NOT_FOUND;
  document.title = meta.title;
  const set = (selector, attr, value) => {
    const el = document.head.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  set('meta[name="description"]', 'content', meta.description);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical && page) canonical.href = new URL(page.path, canonical.href).href;
  let robots = document.head.querySelector('meta[name="robots"]');
  if (!page) {
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex';
  } else if (robots) {
    robots.remove();
  }
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    setHead(pageFor(pathname));
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <ScrollManager />
      <Header />
      <main id="contenido">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/compra-online" element={<CompraOnline />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <aside aria-label="Contacto rápido">
        <WhatsAppFloat />
      </aside>
    </>
  );
}
