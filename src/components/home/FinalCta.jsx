import { Link } from 'react-router-dom';
import { IconArrow } from '../Icons.jsx';

export default function FinalCta() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="wrap reveal">
        <h2 id="cta-title">
          ¿Listo para hacer <em>crecer</em> tu negocio?
        </h2>
        <p className="lead">Dejanos tus datos y un vendedor de tu zona te contacta para darte de alta.</p>
        <div className="cta__actions">
          <Link viewTransition to="/contacto#formulario" className="btn">
            Quiero ser cliente <IconArrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
