import { Link } from 'react-router-dom';
import PageHero from './PageHero.jsx';
import { IconArrow } from '../components/Icons.jsx';
import './pages.css';

export default function NotFound() {
  return (
    <PageHero title="Página no encontrada" lead="La dirección que buscás no existe o cambió de lugar.">
      <div className="page-hero__actions">
        <Link to="/" className="btn btn--white">
          Volver al inicio <IconArrow />
        </Link>
      </div>
    </PageHero>
  );
}
