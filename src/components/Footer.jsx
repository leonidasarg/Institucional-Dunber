import { Link } from 'react-router-dom';
import { SITE, DEPOSITS, waLink } from '../config.js';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer on-red">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <img src="/img/logo-dunber-crema.webp" alt="Dunber" width="200" height="92" loading="lazy" />
          <p>Distribuidora de bebidas de La Rioja. Distribuidores oficiales de Coca-Cola en todo el interior provincial.</p>
        </div>
        <nav aria-label="Pie de página">
          <h2 className="site-footer__title">Sitio</h2>
          <ul>
            <li><Link viewTransition to="/">Inicio</Link></li>
            <li><Link viewTransition to="/nosotros">Nosotros</Link></li>
            <li><Link viewTransition to="/compra-online">Compra online</Link></li>
            <li><Link viewTransition to="/contacto">Contacto</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="site-footer__title">Depósitos</h2>
          <ul>
            {DEPOSITS.map((d) => (
              <li key={d.id}>{d.name}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="site-footer__title">Contacto</h2>
          <ul>
            <li><a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {SITE.whatsappDisplay}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap site-footer__bottom">
        <p>© {new Date().getFullYear()} Dunber S.A. · La Rioja, Argentina</p>
        <p>Coca-Cola y las marcas mencionadas son propiedad de sus respectivos titulares.</p>
      </div>
    </footer>
  );
}
