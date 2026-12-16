import { Link } from 'react-router-dom';
import { IconCart, IconArrow } from '../Icons.jsx';

export default function StoreSplit() {
  return (
    <section className="store" aria-labelledby="store-title">
      <div className="store__media">
        <img
          className="store__photo"
          src="/img/botellas-coca-cola.webp"
          alt="Dos botellas de vidrio de Coca-Cola bien frías sobre una mesa de madera"
          width="821"
          height="860"
          loading="lazy"
          decoding="async"
        />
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
