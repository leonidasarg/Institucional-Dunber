import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPlus } from '../Icons.jsx';

const FAQS = [
  {
    q: '¿Cómo puedo ser cliente?',
    a: (
      <>
        Es muy simple: completá el <Link to="/contacto">formulario de contacto</Link> o escribinos por WhatsApp con el nombre de tu negocio y tu localidad. Un preventista de la zona se comunica con vos para darte el alta y coordinar la primera visita.
      </>
    ),
  },
  {
    q: '¿Dónde distribuyen?',
    a: 'Llegamos a todo el interior de La Rioja desde nuestros cuatro depósitos: Chepes, Chamical, Villa Unión y Milagro. Desde cada uno salen recorridos a las localidades de su zona.',
  },
  {
    q: '¿Cuándo llega mi pedido?',
    a: 'Cada localidad tiene días fijos de visita y de entrega. Cuando hacés tu pedido, tu preventista te confirma qué día lo recibís en tu negocio.',
  },
  {
    q: '¿Cómo es la preventa?',
    a: 'Un preventista visita tu comercio en un día fijo de la semana, revisa con vos el stock, te cuenta las promociones vigentes y toma el pedido. Después nuestro camión lo entrega en la fecha acordada. También podés pedir por la tienda online o por WhatsApp.',
  },
  {
    q: '¿Los productos son de calidad?',
    a: 'Sí. Como distribuidores oficiales de Coca-Cola, todos los productos llegan directo de la embotelladora, con su cadena de almacenamiento y control de vencimientos cuidada en cada depósito.',
  },
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="faq section" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div className="faq__head reveal">
          <h2 id="faq-title">Preguntas frecuentes</h2>
          <p className="lead">¿Te quedó alguna duda? Escribinos y te respondemos en el día.</p>
          <Link to="/contacto" className="btn">Hacer una consulta</Link>
        </div>
        <div className="faq__list reveal">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div className={`faq__item ${isOpen ? 'is-open' : ''}`} key={f.q}>
                <h3>
                  <button
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>{f.q}</span>
                    <IconPlus className="faq__icon" />
                  </button>
                </h3>
                <div className="faq__panel" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
