import { useRef } from 'react';
import useReveal from '../components/useReveal.js';
import PageHero from './PageHero.jsx';
import { SITE, waLink } from '../config.js';
import { IconCart, IconWhatsApp, IconArrow } from '../components/Icons.jsx';
import './pages.css';

const STEPS = [
  { title: 'Ingresá a la tienda', text: 'Entrá con tu usuario de cliente. Si todavía no tenés, pedilo por WhatsApp o desde el formulario de contacto.' },
  { title: 'Armá tu pedido', text: 'Elegí entre más de 300 productos, con precios actualizados y las promos vigentes de tu zona.' },
  { title: 'Confirmá la entrega', text: 'Te confirmamos el día de entrega según el recorrido de tu localidad.' },
  { title: 'Recibilo en tu negocio', text: 'Nuestro camión lo lleva hasta tu puerta. Así de fácil.' },
];

export default function CompraOnline() {
  const ref = useRef(null);
  useReveal(ref);
  const hasStore = Boolean(SITE.storeUrl);
  return (
    <div ref={ref}>
      <PageHero
        title="Compra online"
        lead="Hacé tu pedido cuando quieras, desde el celular o la computadora, y recibilo en tu negocio."
      >
        <div className="page-hero__actions">
          {hasStore ? (
            <a className="btn btn--white" href={SITE.storeUrl} target="_blank" rel="noopener noreferrer">
              <IconCart /> Ir a la tienda <IconArrow />
            </a>
          ) : (
            <span className="btn btn--white" aria-disabled="true" title="Próximamente">
              <IconCart /> Tienda online: próximamente
            </span>
          )}
          <a className="btn btn--ghost" href={waLink('Hola Dunber, quiero hacer un pedido.')} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp /> Pedir por WhatsApp
          </a>
        </div>
      </PageHero>

      <section className="section steps">
        <div className="wrap">
          <h2 className="reveal">Cómo comprar</h2>
          <ol className="steps__list">
            {STEPS.map((s, i) => (
              <li className="reveal" key={s.title} style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="steps__n" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
