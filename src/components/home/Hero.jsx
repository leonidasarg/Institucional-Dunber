import { Link } from 'react-router-dom';
import HeroParticles from '../HeroParticles.jsx';
import Truck from '../Truck.jsx';
import { IconArrow, IconWhatsApp } from '../Icons.jsx';
import { waLink } from '../../config.js';

export default function Hero() {
  return (
    <section className="hero on-red" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <HeroParticles />
      </div>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-big">Somos Dunber</span>
            <span className="hero__title-sub">distribuidora de bebidas de La Rioja</span>
          </h1>
          <p className="hero__lead">Distribuidores oficiales de Coca-Cola en todo el interior.</p>
          <div className="hero__actions">
            <Link viewTransition to="/contacto#formulario" className="btn btn--white">
              Quiero ser cliente <IconArrow />
            </Link>
            <a className="btn btn--ghost" href={waLink()} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp /> WhatsApp
            </a>
          </div>
        </div>
        <div className="hero__truck">
          <Truck />
        </div>
      </div>
      <svg className="hero__edge" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 80 L0 46 C 320 92, 760 -10, 1440 30 L1440 80 Z" fill="var(--crema)" />
      </svg>
    </section>
  );
}
