import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconMenu, IconClose, IconWhatsApp } from './Icons.jsx';
import { waLink } from '../config.js';
import './Header.css';

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/compra-online', label: 'Compra online' },
  { to: '/contacto', label: 'Contacto' },
];

export default function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === '/' && !scrolled;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header ${overHero ? 'is-over-hero' : 'is-solid'} ${open ? 'is-open' : ''}`}>
      <div className="wrap site-header__inner">
        <Link to="/" className="site-header__logo" aria-label="Dunber S.A., ir al inicio">
          <img src={overHero || open ? '/img/logo-dunber-blanco.png' : '/img/logo-dunber-rojo.png'} alt="Dunber" width="140" height="64" />
        </Link>
        <nav className="site-nav" aria-label="Principal">
          <ul id="menu-principal">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li className="site-nav__cta">
              <a className="btn btn--wa" href={waLink()} target="_blank" rel="noopener noreferrer">
                <IconWhatsApp /> Escribinos
              </a>
            </li>
          </ul>
        </nav>
        <button
          className="site-header__toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
      </div>
    </header>
  );
}
