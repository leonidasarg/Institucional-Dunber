// Marcas que distribuimos. Los nombres se muestran en texto: para usar los logos
// oficiales hace falta el archivo provisto por cada marca (ver Manual de Marca, Co-branding).
const BRANDS = [
  { name: 'Coca-Cola', color: '#e30d04' },
  { name: 'Fanta', color: '#f57c00' },
  { name: 'Sprite', color: '#00873e' },
  { name: 'Cepita', color: '#e8a400' },
  { name: 'Powerade', color: '#0057b8' },
  { name: 'Monster', color: '#3a9b1e' },
  { name: 'AdeS', color: '#6a8f2a' },
  { name: 'Aquarius', color: '#0091c8' },
  { name: 'Las 3 Niñas', color: '#1f5fa8' },
  { name: 'Estrella Galicia', color: '#c8102e' },
];

function Row({ ariaHidden }) {
  return (
    <ul className="brands__row" aria-hidden={ariaHidden || undefined}>
      {BRANDS.map((b) => (
        <li key={b.name} className="brands__item" style={{ '--brand': b.color }}>
          <span className="brands__dot" />
          {b.name}
        </li>
      ))}
    </ul>
  );
}

export default function Brands() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="wrap brands__head reveal">
        <h2 id="brands-title">Las marcas que elegimos</h2>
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
