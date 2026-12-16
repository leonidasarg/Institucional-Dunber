import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconMenu, IconClose } from './Icons.jsx';
import './Header.css';

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/compra-online', label: 'Compra online' },
  { to: '/contacto', label: 'Contacto' },
];

const MOBILE = '(max-width: 860px)';

// En el inicio, el header pasa de transparente (sobre el hero rojo) a sólido al bajar.
// Donde el navegador soporta animaciones ligadas al scroll, lo hace el CSS solo;
// si no, se usa este listener como respaldo.
const scrollDriven =
  typeof CSS !== 'undefined' && CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

// Lo que queda detrás del menú móvil abierto: se vuelve inerte (ni foco ni clics)
const BEHIND = ['.skip-link', '#contenido', '.site-footer', '.wa-float'];

export default function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (scrollDriven || !isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  // Si se agranda la ventana a escritorio con el menú abierto, se cierra
  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const onChange = () => !mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Menú móvil abierto = modal: el resto de la página queda inerte, Escape cierra
  // y el foco vuelve al botón. El scroll de fondo se bloquea desde el CSS (html:has(...)).
  useEffect(() => {
    if (!open) return;
    const behind = BEHIND.map((s) => document.querySelector(s)).filter(Boolean);
    behind.forEach((el) => (el.inert = true));
    navRef.current?.querySelector('a')?.focus();
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const state = isHome ? (scrollDriven ? 'is-home' : scrolled ? 'is-home is-solid' : 'is-home is-over-hero') : 'is-solid';

  return (
    <header className={`site-header ${state} ${open ? 'is-open' : ''}`}>
      <div className="wrap site-header__inner">
        <Link viewTransition to="/" className="site-header__logo" aria-label="Dunber S.A., ir al inicio">
          {/* Las dos versiones del logo se superponen y el CSS cruza su opacidad */}
          <img className="site-header__logo-light" src="/img/logo-dunber-blanco.webp" alt="" width="140" height="63" />
          <img className="site-header__logo-dark" src="/img/logo-dunber-rojo.webp" alt="" width="140" height="63" />
        </Link>
        <nav className="site-nav" aria-label="Principal" ref={navRef}>
          <ul id="menu-principal">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink viewTransition to={l.to} end={l.end}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li className="site-nav__cta">
              <Link viewTransition className="btn" to="/contacto#formulario">
                Quiero ser cliente
              </Link>
            </li>
          </ul>
        </nav>
        <button
          ref={toggleRef}
          type="button"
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
