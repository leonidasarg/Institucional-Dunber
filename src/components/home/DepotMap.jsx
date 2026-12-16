import { useEffect, useRef, useState } from 'react';
import { animate, createAnimatable, stagger } from 'animejs';
import { DEPOSITS, waLink } from '../../config.js';
import { IconPin, IconWhatsApp } from '../Icons.jsx';

const IMG_W = 1173;
const IMG_H = 1368;
const pt = (d) => [(d.x / 100) * IMG_W, (d.y / 100) * IMG_H];

// Recorrido que une los depósitos (de oeste a sur)
const ORDER = ['villa-union', 'chamical', 'milagro', 'chepes'];
const routePath = () => {
  const pts = ORDER.map((id) => pt(DEPOSITS.find((d) => d.id === id)));
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const nx = -(y1 - y0) * 0.18;
    const ny = (x1 - x0) * 0.18;
    d += ` Q${mx + nx} ${my + ny} ${x1} ${y1}`;
  }
  return d;
};

export default function DepotMap() {
  const stage = useRef(null);
  const plane = useRef(null);
  const [active, setActive] = useState(null);
  const current = DEPOSITS.find((d) => d.id === active);
  const timer = useRef(0);
  const enter = (id) => {
    clearTimeout(timer.current);
    setActive(id);
  };
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), 220);
  };

  useEffect(() => {
    const st = stage.current;
    const pl = plane.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const tilt = createAnimatable(pl, {
      rotateX: { unit: 'deg', duration: 1000 },
      rotateY: { unit: 'deg', duration: 1000 },
      x: { duration: 1200 },
      y: { duration: 1200 },
      ease: 'outQuart',
    });
    const onMove = (e) => {
      const r = st.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tilt.rotateY(nx * 16);
      tilt.rotateX(18 - ny * 14);
      tilt.x(nx * -24);
      tilt.y(ny * -18);
    };
    const onLeave = () => {
      tilt.rotateY(0);
      tilt.rotateX(14);
      tilt.x(0);
      tilt.y(0);
    };
    onLeave();
    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerleave', onLeave);

    // Entrada: el mapa "aterriza", se dibuja el recorrido y caen los pines
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate(pl.querySelector('.map__img'), { opacity: [0, 1], scale: [0.92, 1], duration: 1200, ease: 'outExpo' });
      animate(pl.querySelector('.map__route'), { strokeDashoffset: [1, 0], duration: 2200, delay: 500, ease: 'inOutQuad' });
      animate(pl.querySelectorAll('.map__drop'), {
        translateY: [-60, 0],
        opacity: [0, 1],
        duration: 900,
        delay: stagger(220, { start: 700 }),
        ease: 'outBounce',
      });
    }, { threshold: 0.3 });
    io.observe(st);

    return () => {
      st.removeEventListener('pointermove', onMove);
      st.removeEventListener('pointerleave', onLeave);
      io.disconnect();
      tilt.revert && tilt.revert();
    };
  }, []);

  return (
    <section className="depots section on-red" aria-labelledby="depots-title" id="depositos">
      <div className="wrap depots__grid">
        <div className="depots__copy reveal">
          <h2 id="depots-title">Cuatro depósitos, todo el interior riojano</h2>
          <p className="depots__lead">
            Estamos cerca de tu negocio. Desde cada depósito salen nuestros camiones a recorrer los pueblos de la zona.
          </p>
          <ul className="depots__list">
            {DEPOSITS.map((d) => (
              <li key={d.id}>
                <button
                  className={`depots__item ${active === d.id ? 'is-active' : ''}`}
                  onPointerEnter={() => enter(d.id)}
                  onPointerLeave={leave}
                  onFocus={() => enter(d.id)}
                  onBlur={leave}
                  onClick={() => enter(d.id)}
                >
                  <IconPin />
                  <span className="depots__name">{d.name}</span>
                  <span className="depots__zone">{d.zone}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="map" ref={stage}>
          <div className="map__plane" ref={plane}>
            <img className="map__img" src="/img/mapa-la-rioja.png" alt="Mapa de la provincia de La Rioja con los depósitos de Dunber" width={IMG_W} height={IMG_H} loading="lazy" />
            <svg className="map__svg" viewBox={`0 0 ${IMG_W} ${IMG_H}`} aria-hidden="true">
              <path className="map__route" d={routePath()} pathLength="1" />
            </svg>
            {DEPOSITS.map((d) => (
              <button
                key={d.id}
                className={`map__pin ${active === d.id ? 'is-active' : ''}`}
                style={{ left: `${d.x}%`, top: `${d.y}%` }}
                onPointerEnter={() => enter(d.id)}
                onPointerLeave={leave}
                onFocus={() => enter(d.id)}
                onBlur={leave}
                onClick={() => enter(d.id)}
                aria-label={`Depósito ${d.name}`}
              >
                <span className="map__drop">
                  <span className="map__pulse" />
                  <span className="map__dot">
                    <img src="/img/isotipo.webp" alt="" width="20" height="20" />
                  </span>
                  <span className="map__label">{d.name}</span>
                </span>
              </button>
            ))}
            {current && (
              <div
                className={`map__card ${current.x > 60 ? 'is-left' : ''}`}
                style={{ left: `${current.x}%`, top: `${current.y}%` }}
                role="status"
                onPointerEnter={() => enter(current.id)}
                onPointerLeave={leave}
              >
                <strong>Depósito {current.name}</strong>
                <span>{current.dept}</span>
                <span>Zona: {current.zone}</span>
                <a href={waLink(`Hola Dunber, quiero hacer una consulta para la zona de ${current.name}.`)} target="_blank" rel="noopener noreferrer">
                  <IconWhatsApp /> Consultar en esta zona
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
