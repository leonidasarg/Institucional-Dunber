import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { IconTruck, IconChat, IconTag, IconSpark } from '../Icons.jsx';

const STATS = [
  { value: 1200, prefix: '+', label: 'clientes recurrentes' },
  { value: 300, prefix: '+', label: 'productos para elegir' },
  { value: 4, prefix: '', label: 'depósitos en el interior' },
];

const VALUES = [
  {
    icon: IconTruck,
    title: 'Distribución propia',
    text: 'Nuestra flota llega hasta la puerta de tu negocio, en cada pueblo de nuestra zona.',
  },
  {
    icon: IconChat,
    title: 'Atención personalizada',
    text: 'Un preventista que conoce tu comercio, tus ventas y lo que te conviene pedir.',
  },
  {
    icon: IconTag,
    title: 'Las promos más actuales',
    text: 'Te avisamos primero de cada promoción para que vendas más y ganes mejor margen.',
  },
  {
    icon: IconSpark,
    title: 'Lanzamientos primero',
    text: 'Los productos recién salidos al mercado llegan a tu heladera sin esperar.',
  },
];

function Counter({ value, prefix }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    const obj = { n: 0 };
    el.textContent = prefix + '0';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate(obj, {
        n: value,
        duration: 2000,
        ease: 'outExpo',
        modifier: Math.round,
        onUpdate: () => {
          el.textContent = prefix + obj.n.toLocaleString('es-AR');
        },
      });
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [value, prefix]);
  return <span ref={ref}>{prefix + value.toLocaleString('es-AR')}</span>;
}

export default function ValueProps() {
  return (
    <section className="values section" aria-labelledby="values-title">
      <div className="wrap">
        <div className="values__head reveal">
          <h2 id="values-title">Todo lo que tu negocio necesita para vender más</h2>
          <p className="lead">
            Abastecemos almacenes, kioscos, supermercados, bares y restaurantes del interior riojano con las bebidas que tus clientes piden.
          </p>
        </div>

        <dl className="values__stats reveal">
          {STATS.map((s) => (
            <div className="values__stat" key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <strong className="values__num"><Counter {...s} /></strong>
                <span className="values__label">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="values__list">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <li className="values__item reveal" key={title} style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="values__icon"><Icon /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
