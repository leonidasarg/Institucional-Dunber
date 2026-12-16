import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPlus } from '../Icons.jsx';

const FAQS = [
  {
    q: '¿Cómo puedo ser cliente?',
    a: (
      <>
        Es muy simple: completá el <Link viewTransition to="/contacto">formulario de contacto</Link> o escribinos por WhatsApp con el nombre de tu negocio y tu localidad. Un preventista de la zona se comunica con vos para darte el alta y coordinar la primera visita.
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

// Cada respuesta cerrada queda con hidden="until-found": no se ve, pero la búsqueda del
// navegador (Ctrl+F) la encuentra y dispara `beforematch`, que abre esa pregunta.
// React 18 trata `hidden` como booleano, así que el atributo se maneja a mano.
function FaqItem({ f, i, isOpen, onToggle, onReveal }) {
  const item = useRef(null);
  const panel = useRef(null);
  const content = useRef(null);
  const mounted = useRef(false);

  useLayoutEffect(() => {
    const el = content.current;
    const first = !mounted.current;
    mounted.current = true;
    if (isOpen) {
      el.removeAttribute('hidden');
      return;
    }
    const hide = () => el.setAttribute('hidden', 'until-found');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (first || reduce) {
      hide();
      return;
    }
    // Se oculta recién cuando termina de cerrarse, para que el cierre se vea animado
    const pnl = panel.current;
    const onEnd = (e) => e.target === pnl && done();
    const timer = setTimeout(() => done(), 700);
    function done() {
      clearTimeout(timer);
      pnl.removeEventListener('transitionend', onEnd);
      hide();
    }
    pnl.addEventListener('transitionend', onEnd);
    return () => {
      clearTimeout(timer);
      pnl.removeEventListener('transitionend', onEnd);
    };
  }, [isOpen]);

  useEffect(() => {
    const el = content.current;
    const onMatch = () => {
      // El navegador va a desplazarse hasta el texto encontrado: se abre sin animación
      // para que el panel ya tenga su alto real en ese momento.
      const pnl = panel.current;
      pnl.style.transition = 'none';
      item.current.classList.add('is-open');
      requestAnimationFrame(() => requestAnimationFrame(() => (pnl.style.transition = '')));
      onReveal(i);
    };
    el.addEventListener('beforematch', onMatch);
    return () => el.removeEventListener('beforematch', onMatch);
  }, [i, onReveal]);

  return (
    <div className={`faq__item ${isOpen ? 'is-open' : ''}`} ref={item}>
      <h3>
        <button type="button" id={`faq-q-${i}`} aria-expanded={isOpen} aria-controls={`faq-a-${i}`} onClick={() => onToggle(i)}>
          <span>{f.q}</span>
          <IconPlus className="faq__icon" />
        </button>
      </h3>
      <div className="faq__panel" ref={panel}>
        <div id={`faq-a-${i}`} ref={content}>
          <p>{f.a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  // Varias preguntas pueden quedar abiertas a la vez: así se pueden comparar respuestas
  // y el contenido no se corre de lugar al abrir otra.
  const [open, setOpen] = useState(() => new Set([0]));
  const toggle = (i) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  const reveal = useRef((i) => setOpen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))).current;

  return (
    <section className="faq section" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div className="faq__head reveal">
          <h2 id="faq-title">Preguntas frecuentes</h2>
          <p className="lead">¿Te quedó alguna duda? Escribinos y te respondemos en el día.</p>
          <Link viewTransition to="/contacto" className="btn">Hacer una consulta</Link>
        </div>
        <div className="faq__list reveal">
          {FAQS.map((f, i) => (
            <FaqItem key={f.q} f={f} i={i} isOpen={open.has(i)} onToggle={toggle} onReveal={reveal} />
          ))}
        </div>
      </div>
    </section>
  );
}
