// Marcas que distribuimos. Los logos salen de la carpeta de marcas de Dunber (public/img/marcas).
const BRANDS = [
  { name: 'Coca-Cola', logo: '/img/marcas/coca-cola.png' },
  { name: 'Fanta', logo: '/img/marcas/fanta.png' },
  { name: 'Sprite', logo: '/img/marcas/sprite.png' },
  { name: 'Cepita', logo: '/img/marcas/cepita.png' },
  { name: 'Powerade', logo: '/img/marcas/powerade.png' },
  { name: 'Monster', logo: '/img/marcas/monster.png' },
  { name: 'AdeS', logo: '/img/marcas/ades.png' },
  { name: 'Aquarius', logo: '/img/marcas/aquarius.png' },
  { name: 'Las Tres Niñas', logo: '/img/marcas/las-3-ninas.png' },
  { name: 'Estrella Galicia', logo: '/img/marcas/estrella-galicia.png' },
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
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="wrap brands__head reveal">
        <h2 id="brands-title">Nuestras marcas</h2>
        <p className="lead">Las bebidas líderes del país, siempre frías en tu heladera.</p>
      </div>
      <div className="brands__marquee" tabIndex={0} aria-label="Marcas que distribuimos">
        <div className="brands__track">
          <Row />
          <Row ariaHidden />
        </div>
      </div>
    </section>
  );
}
