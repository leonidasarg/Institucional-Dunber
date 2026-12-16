import { useRef } from 'react';
import { Link } from 'react-router-dom';
import useReveal from '../components/useReveal.js';
import PageHero from './PageHero.jsx';
import { DEPOSITS } from '../config.js';
import { IconArrow } from '../components/Icons.jsx';
import './pages.css';

const PILLARS = [
  { title: 'Cercanía', text: 'Somos del interior y trabajamos para el interior. Conocemos cada pueblo, cada ruta y a cada cliente por su nombre.' },
  { title: 'Cumplimiento', text: 'Lo que acordamos, lo cumplimos: el pedido correcto, el día pactado, en la puerta de tu negocio.' },
  { title: 'Respaldo', text: 'Como distribuidores oficiales de Coca-Cola, trabajamos con productos originales y los estándares de una marca líder.' },
];

export default function Nosotros() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div ref={ref}>
      <PageHero
        title="Nosotros"
        lead="Dunber S.A. es una distribuidora de bebidas riojana. Llevamos las marcas del sistema Coca-Cola a cada rincón del interior de La Rioja."
      />

      <section className="section about">
        <div className="wrap about__grid">
          <h2 className="reveal">Llegar donde otros no llegan</h2>
          <div className="about__text reveal">
            <p>
              El interior riojano tiene distancias largas, rutas exigentes y pueblos que merecen el mismo servicio que una gran ciudad. Para eso existe Dunber: para que el almacén, el kiosco o el bar de cada localidad tenga sus bebidas a tiempo, frías y al mejor precio.
            </p>
            <p>
              Trabajamos con una red de cuatro depósitos en Chepes, Chamical, Villa Unión y Milagro, flota propia de reparto y un equipo de preventistas que visita a cada cliente en su negocio. Hoy acompañamos a más de 1200 comercios con más de 300 productos.
            </p>
          </div>
        </div>
      </section>

      <section className="section pillars">
        <div className="wrap">
          <h2 className="reveal">Cómo trabajamos</h2>
          <ol className="pillars__list">
            {PILLARS.map((p, i) => (
              <li className="reveal" key={p.title} style={{ transitionDelay: `${i * 100}ms` }}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section about-depots">
        <div className="wrap">
          <h2 className="reveal">Nuestros depósitos</h2>
          <ul className="about-depots__list">
            {DEPOSITS.map((d) => (
              <li className="reveal" key={d.id}>
                <strong>{d.name}</strong>
                <span>{d.dept}</span>
                <span>{d.zone}</span>
              </li>
            ))}
          </ul>
          <Link viewTransition to="/#depositos" className="btn reveal">
            Ver el mapa de cobertura <IconArrow />
          </Link>
        </div>
      </section>
    </div>
  );
}
