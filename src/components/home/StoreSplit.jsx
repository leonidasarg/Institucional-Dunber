import { Link } from 'react-router-dom';
import { IconCart, IconArrow } from '../Icons.jsx';

// Ilustración provisoria: reemplazar por una foto real de botellas cuando esté disponible.
const BOTTLES = [
  { x: 40, h: 300, w: 64 },
  { x: 120, h: 360, w: 74 },
  { x: 210, h: 410, w: 84 },
  { x: 310, h: 350, w: 72 },
  { x: 392, h: 290, w: 62 },
];

function Bottle({ x, h, w, i }) {
  const base = 470;
  const top = base - h;
  const neck = w * 0.34;
  const cx = x + w / 2;
  return (
    <g className="bottle" style={{ '--i': i }}>
      <path
        d={`M${cx - neck / 2} ${top + 18}
            L${cx - neck / 2} ${top + 46}
            C ${cx - neck / 2} ${top + 80}, ${x} ${top + 96}, ${x} ${top + 140}
            L${x} ${base - 14} Q ${x} ${base} ${x + 14} ${base}
            L${x + w - 14} ${base} Q ${x + w} ${base} ${x + w} ${base - 14}
            L${x + w} ${top + 140}
            C ${x + w} ${top + 96}, ${cx + neck / 2} ${top + 80}, ${cx + neck / 2} ${top + 46}
            L${cx + neck / 2} ${top + 18} Z`}
        fill="#3b0d08"
        stroke="rgba(255,255,255,.25)"
        strokeWidth="2"
      />
      <rect x={cx - neck / 2 - 3} y={top} width={neck + 6} height="20" rx="4" fill="#e30d04" />
      <rect x={x} y={top + 170} width={w} height={Math.min(90, h * 0.24)} fill="#e30d04" />
      <path
        d={`M${x} ${top + 210} C ${x + w * 0.3} ${top + 190}, ${x + w * 0.7} ${top + 236}, ${x + w} ${top + 206}`}
        stroke="#fff"
        strokeWidth="5"
        fill="none"
      />
      <path d={`M${x + 10} ${top + 150} L${x + 10} ${base - 20}`} stroke="rgba(255,255,255,.28)" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export default function StoreSplit() {
  return (
    <section className="store" aria-labelledby="store-title">
      <div className="store__media">
        <svg viewBox="0 0 500 500" className="store__bottles" role="img" aria-label="Botellas de gaseosa">
          <circle cx="250" cy="300" r="210" fill="#8e0a05" />
          {BOTTLES.map((b, i) => (
            <Bottle key={i} {...b} i={i} />
          ))}
        </svg>
      </div>
      <div className="store__copy reveal">
        <h2 id="store-title">Comprá en nuestra tienda online</h2>
        <p className="lead">
          Armá tu pedido cuando quieras, desde el celular o la computadora, con precios actualizados y todas las promos del momento. Nosotros lo llevamos a tu negocio.
        </p>
        <Link viewTransition to="/compra-online" className="btn">
          <IconCart /> Ir a la tienda online <IconArrow />
        </Link>
      </div>
    </section>
  );
}
