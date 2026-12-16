import { useEffect, useRef, useState } from 'react';
import { animate, createTimeline, stagger } from 'animejs';
import './Truck.css';

// El camión mira a la derecha (avanza hacia adelante, en el sentido de lectura)
const WHEELS = [
  { cx: 464, cy: 238 },
  { cx: 188, cy: 238 },
  { cx: 114, cy: 238 },
];

function Wheel({ cx, cy }) {
  return (
    <g className="truck__wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="30" fill="#161616" />
      <circle cx={cx} cy={cy} r="25" fill="none" stroke="#2c2c2c" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="14" fill="#e9e1d0" />
      <g stroke="#9a9184" strokeWidth="3" strokeLinecap="round">
        <line x1={cx} y1={cy - 13} x2={cx} y2={cy + 13} />
        <line x1={cx - 13} y1={cy} x2={cx + 13} y2={cy} />
      </g>
      <circle cx={cx} cy={cy} r="4.5" fill="#e30d04" />
    </g>
  );
}

export default function Truck() {
  const root = useRef(null);
  const [bubble, setBubble] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const q = (s) => el.querySelectorAll(s);
    if (reduce) return;

    const anims = [];

    // Ruedas girando hacia adelante (sentido horario)
    const wheels = animate(q('.truck__wheel'), {
      rotate: '1turn',
      duration: 420,
      ease: 'linear',
      loop: true,
    });
    anims.push(wheels);

    // Llegada: entra desde la izquierda y frena con rebote
    const tl = createTimeline({ defaults: { ease: 'outExpo' } });
    tl.add(el.querySelector('.truck__drive'), { x: [-520, 0], duration: 1600, ease: 'outBack(1.1)' })
      .add(el.querySelector('.truck__body'), { rotate: [0, 2.4, 0], duration: 700, ease: 'outElastic(1, .5)' }, '-=500')
      .add(wheels, { speed: [3, 0.35], duration: 1600, ease: 'outQuad' }, 0)
      .add(q('.truck__speed line'), { opacity: [0.9, 0], duration: 800 }, 900);
    anims.push(tl);

    // Respiración del motor: carrocería que se mueve sobre la suspensión
    anims.push(
      animate(el.querySelector('.truck__body'), {
        y: [0, -2.5],
        duration: 360,
        ease: 'inOutSine',
        loop: true,
        alternate: true,
        delay: 1700,
      })
    );

    // Humo del escape
    anims.push(
      animate(q('.truck__puff'), {
        x: [0, -46],
        y: [0, -34],
        scale: [0.4, 1.8],
        opacity: [0.7, 0],
        duration: 1800,
        ease: 'outQuad',
        loop: true,
        delay: stagger(600, { start: 1500 }),
      })
    );

    // Línea de ruta: se desplaza hacia atrás (izquierda) mientras el camión avanza
    anims.push(
      animate(el.querySelector('.truck__road'), {
        strokeDashoffset: [0, 88],
        duration: 900,
        ease: 'linear',
        loop: true,
      })
    );

    return () => {
      anims.forEach((a) => a.revert && a.revert());
    };
  }, []);

  const honk = () => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setBubble(true);
    createTimeline()
      .add(el.querySelector('.truck__shake'), {
        scaleY: [1, 0.9, 1.06, 1],
        scaleX: [1, 1.05, 0.98, 1],
        duration: 650,
        ease: 'outElastic(1, .45)',
      })
      .add(el.querySelectorAll('.truck__beam'), { opacity: [0, 1, 0, 1, 0], duration: 700, ease: 'linear' }, 0)
      .add(el.querySelector('.truck__bubble'), { scale: [0.3, 1], opacity: [0, 1], rotate: [-12, 0], duration: 550, ease: 'outBack(2)' }, 0)
      .add(el.querySelector('.truck__bubble'), { opacity: 0, scale: 0.8, duration: 300, ease: 'inQuad', delay: 900, onComplete: () => setBubble(false) });
  };

  return (
    <div className="truck" ref={root} onPointerEnter={honk} onClick={honk}>
      <div className={`truck__bubble ${bubble ? 'is-on' : ''}`} aria-hidden="true">
        ¡Llegamos a tu negocio!
      </div>
      <div className="truck__frame">
        <svg
          className="truck__svg"
          viewBox="0 0 560 300"
          role="img"
          aria-label="Camión de reparto rojo de Dunber"
        >
          <defs>
            <linearGradient id="tk-box" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e30d04" />
              <stop offset="1" stopColor="#e30d04" />
            </linearGradient>
            <linearGradient id="tk-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fdf7ea" />
              <stop offset="1" stopColor="#e6d7b6" />
            </linearGradient>
            <radialGradient id="tk-beam" cx="0" cy="0.5" r="1">
              <stop offset="0" stopColor="#fff6c9" stopOpacity="0.95" />
              <stop offset="1" stopColor="#fff6c9" stopOpacity="0" />
            </radialGradient>
            <clipPath id="tk-coke">
              <circle cx="336" cy="112" r="44" />
            </clipPath>
          </defs>

          <g className="truck__speed" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9">
            <line x1="4" y1="90" x2="48" y2="90" opacity="0" />
            <line x1="4" y1="130" x2="40" y2="130" opacity="0" />
            <line x1="10" y1="170" x2="52" y2="170" opacity="0" />
          </g>

          <line className="truck__road" x1="0" y1="282" x2="560" y2="282" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeDasharray="48 40" strokeLinecap="round" />

          <g className="truck__drive">
            <ellipse cx="270" cy="270" rx="250" ry="10" fill="rgba(60,0,0,.35)" />
            {[0, 1, 2].map((i) => (
              <circle key={i} className="truck__puff" cx="48" cy="226" r="9" fill="rgba(255,255,255,.75)" opacity="0" />
            ))}

            <g className="truck__shake" style={{ transformOrigin: '270px 268px' }}>
              <g className="truck__body" style={{ transformOrigin: '290px 240px' }}>
                <g transform="matrix(-1 0 0 1 560 0)">
                {/* chasis */}
                <rect x="24" y="214" width="490" height="16" rx="5" fill="#2a2222" />
                <rect x="500" y="218" width="22" height="7" rx="3" fill="#4a4040" />

                {/* caja */}
                <rect x="152" y="34" width="354" height="182" rx="14" fill="url(#tk-box)" />
                <rect x="152" y="34" width="354" height="182" rx="14" fill="none" stroke="#8e0a05" strokeOpacity=".35" strokeWidth="2" />
                <path d="M160 186 C 250 210, 380 140, 498 120 L498 150 C 390 166, 270 220, 160 206 Z" fill="#fff" opacity=".95" />
                <rect x="152" y="34" width="354" height="10" rx="5" fill="#fff" opacity=".18" />

                {/* cabina */}
                <path d="M154 216 L30 216 Q16 216 16 202 L16 156 Q16 142 30 138 L54 132 L80 92 Q88 80 102 80 L154 80 Z" fill="#e30d04" />
                <path d="M154 80 L102 80 Q88 80 80 92 L54 132 L30 138 Q16 142 16 156 L16 168 L154 168 Z" fill="#fff" opacity=".07" />
                <path d="M62 134 L86 98 Q90 93 97 93 L136 93 Q141 93 141 98 L141 134 Z" fill="url(#tk-glass)" stroke="#8e0a05" strokeWidth="2.5" />
                <path d="M100 98 L84 124" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
                <line x1="104" y1="140" x2="104" y2="208" stroke="#8e0a05" strokeOpacity=".45" strokeWidth="2" />
                <rect x="112" y="150" width="20" height="5" rx="2.5" fill="#8e0a05" opacity=".55" />
                <rect x="138" y="104" width="10" height="26" rx="4" fill="#2a2222" />
                {/* frente */}
                <rect x="10" y="190" width="40" height="18" rx="6" fill="#2a2222" />
                <rect x="16" y="160" width="16" height="14" rx="4" fill="#fff3c4" stroke="#8e0a05" strokeWidth="2" />
                <path className="truck__beam" d="M18 167 L-60 140 L-60 196 Z" fill="url(#tk-beam)" opacity="0" />
                <rect x="20" y="180" width="26" height="4" rx="2" fill="#8e0a05" opacity=".5" />
                </g>

                {/* logos sobre la caja (fuera del espejo para que se lean bien) */}
                <image href="/img/logo-dunber-blanco.webp" x="74" y="62" width="196" height="91" />
                <circle cx="336" cy="112" r="50" fill="#fff" />
                <image
                  href="/img/marcas/coca-cola.png"
                  x="276"
                  y="55"
                  width="120"
                  height="113"
                  clipPath="url(#tk-coke)"
                />
              </g>
            </g>

            {WHEELS.map((w, i) => (
              <Wheel key={i} {...w} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
