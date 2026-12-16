import { useState } from 'react';
import { IconPause, IconPlay } from '../Icons.jsx';

// Marcas que distribuimos. Los logos salen de la carpeta de marcas de Dunber (public/img/marcas).
const BRANDS = [
  { name: 'Coca-Cola', logo: '/img/marcas/coca-cola.webp' },
  { name: 'Fanta', logo: '/img/marcas/fanta.webp' },
  { name: 'Sprite', logo: '/img/marcas/sprite.webp' },
  { name: 'Cepita', logo: '/img/marcas/cepita.webp' },
  { name: 'Powerade', logo: '/img/marcas/powerade.webp' },
  { name: 'Monster', logo: '/img/marcas/monster.webp' },
  { name: 'AdeS', logo: '/img/marcas/ades.webp' },
  { name: 'Aquarius', logo: '/img/marcas/aquarius.webp' },
  { name: 'Las Tres Niñas', logo: '/img/marcas/las-3-ninas.webp' },
  { name: 'Estrella Galicia', logo: '/img/marcas/estrella-galicia.webp' },
];

function Row({ ariaHidden }) {
  return (
    <ul className="brands__row" aria-hidden={ariaHidden || undefined}>
      {BRANDS.map((b) => (
        <li key={b.name} className="brands__item">
          {b.logo ? (
            <img src={b.logo} alt={ariaHidden ? '' : b.name} width="130" height="122" loading="lazy" decoding="async" />
          ) : (
            <span className="brands__word" style={{ '--bg': b.bg, '--fg': b.fg }}>
              {b.name}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Brands() {
  // El carrusel se mueve solo: botón visible para detenerlo (WCAG 2.2.2)
  const [paused, setPaused] = useState(false);
  return (
    <section className={`brands ${paused ? 'is-paused' : ''}`} aria-labelledby="brands-title">
      <div className="wrap brands__head reveal">
        <h2 id="brands-title">Nuestras marcas</h2>
        <p className="lead">Las bebidas líderes del país, siempre frías en tu heladera.</p>
        <button
          type="button"
          className="brands__toggle"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? 'Reanudar el movimiento de las marcas' : 'Pausar el movimiento de las marcas'}
        >
          {paused ? <IconPlay /> : <IconPause />}
        </button>
      </div>
      <div className="brands__marquee">
        <div className="brands__track">
          <Row />
          <Row ariaHidden />
        </div>
      </div>
    </section>
  );
}
