import { useEffect, useRef, useState, useCallback } from 'react';
import { animate, stagger } from 'animejs';
import { IconPause, IconPlay, IconStar, IconArrow } from '../Icons.jsx';

// IMPORTANTE: reseñas de EJEMPLO. Reemplazar por reseñas reales de clientes antes de publicar.
const REVIEWS = [
  { name: 'Marcela Quinteros', place: 'Almacén en Chepes', when: 'hace 2 semanas', stars: 5, text: 'El pedido llega siempre el día que corresponde y el chofer me ayuda a acomodar todo. Con la preventa me organizo la semana sin problemas.' },
  { name: 'Ramón Agüero', place: 'Kiosco en Chamical', when: 'hace 1 mes', stars: 5, text: 'Lo mejor es la atención. El preventista me avisa de las promos antes que nadie y eso se nota en las ventas del verano.' },
  { name: 'Silvia Romero', place: 'Despensa en Villa Unión', when: 'hace 3 semanas', stars: 5, text: 'Estamos lejos de todo y aun así nunca me faltó mercadería. Cumplidos y muy amables.' },
  { name: 'Diego Carrizo', place: 'Bar en Milagro', when: 'hace 2 meses', stars: 4, text: 'Buena variedad, tienen de todo: gaseosas, aguas, energizantes y cerveza. Los lanzamientos los tengo primero que el resto.' },
  { name: 'Norma Vera', place: 'Supermercado en Olta', when: 'hace 1 semana', stars: 5, text: 'Trabajamos con Dunber hace años. Seriedad, precio y una relación de confianza que no es fácil de encontrar.' },
  { name: 'Lucas Brizuela', place: 'Rotisería en Chamical', when: 'hace 5 días', stars: 5, text: 'Hago el pedido por WhatsApp en dos minutos y al otro día lo tengo. Súper práctico para un negocio chico.' },
];

const COLORS = ['#e30d04', '#8e0a05', '#4a4a4a', '#111111'];

function Card({ r, i }) {
  const ref = useRef(null);
  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onEnter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(ref.current.querySelectorAll('.review__stars svg'), {
      scale: [1, 1.35, 1],
      rotate: [0, 18, 0],
      duration: 600,
      delay: stagger(60),
      ease: 'outBack(2)',
    });
  };
  const onLeave = () => {
    const el = ref.current;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  return (
    <article className="review" ref={ref} onPointerMove={onMove} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <header className="review__head">
        <span className="review__avatar" style={{ background: COLORS[i % COLORS.length] }} aria-hidden="true">
          {r.name.charAt(0)}
        </span>
        <div>
          <h3 className="review__name">{r.name}</h3>
          <p className="review__place">{r.place}</p>
        </div>
      </header>
      <div className="review__meta">
        <span className="review__stars" aria-label={`${r.stars} de 5 estrellas`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <IconStar key={n} filled={n <= r.stars} />
          ))}
        </span>
        <span className="review__when">{r.when}</span>
      </div>
      <p className="review__text">{r.text}</p>
    </article>
  );
}

export default function Reviews() {
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const paused = useRef(false);
  // Pausa explícita (WCAG 2.2.2): el carrusel avanza solo, así que tiene que poder detenerse
  const [stopped, setStopped] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const max = Math.max(0, REVIEWS.length - perView);

  useEffect(() => {
    const calc = () => setPerView(window.innerWidth < 700 ? 1 : window.innerWidth < 1024 ? 2 : 3);
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  useEffect(() => {
    if (index > max) setIndex(max);
  }, [max, index]);

  const go = useCallback((d) => setIndex((i) => (i + d > max ? 0 : i + d < 0 ? max : i + d)), [max]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAutoplay(!mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!autoplay || stopped) return;
    const id = setInterval(() => {
      if (!paused.current && document.visibilityState === 'visible') go(1);
    }, 4800);
    return () => clearInterval(id);
  }, [go, autoplay, stopped]);

  const avg = (REVIEWS.reduce((a, r) => a + r.stars, 0) / REVIEWS.length).toFixed(1).replace('.', ',');

  return (
    <section className="reviews section" aria-labelledby="reviews-title">
      <div className="wrap">
        <div className="reviews__head reveal">
          <div>
            <h2 id="reviews-title">Lo que dicen nuestros clientes</h2>
            <p className="reviews__score">
              <strong>{avg}</strong>
              <span className="review__stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} />)}
              </span>
              <span>promedio de reseñas</span>
            </p>
          </div>
          <div className="reviews__nav">
            {autoplay && (
              <button
                className="reviews__btn"
                onClick={() => setStopped((v) => !v)}
                aria-label={stopped ? 'Reanudar el pase automático de reseñas' : 'Pausar el pase automático de reseñas'}
              >
                {stopped ? <IconPlay /> : <IconPause />}
              </button>
            )}
            <button className="reviews__btn" onClick={() => go(-1)} aria-label="Reseña anterior">
              <IconArrow style={{ transform: 'scaleX(-1)' }} />
            </button>
            <button className="reviews__btn" onClick={() => go(1)} aria-label="Reseña siguiente">
              <IconArrow />
            </button>
          </div>
        </div>
        <div
          className="reviews__viewport"
          onPointerEnter={() => (paused.current = true)}
          onPointerLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
        >
          <div
            className="reviews__track"
            style={{ '--per': perView, transform: `translateX(calc(${-index} * (100% + var(--gap)) / var(--per)))` }}
          >
            {REVIEWS.map((r, i) => (
              <div className="reviews__slide" key={r.name} aria-hidden={i < index || i >= index + perView}>
                <Card r={r} i={i} />
              </div>
            ))}
          </div>
        </div>
        <div className="reviews__dots" role="tablist" aria-label="Elegir reseñas">
          {Array.from({ length: max + 1 }, (_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === index}
              aria-label={`Ir al grupo ${i + 1}`}
              className={i === index ? 'is-active' : ''}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
