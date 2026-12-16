import { useRef } from 'react';
import useReveal from '../components/useReveal.js';
import Hero from '../components/home/Hero.jsx';
import ValueProps from '../components/home/ValueProps.jsx';
import Brands from '../components/home/Brands.jsx';
import StoreSplit from '../components/home/StoreSplit.jsx';
// Reseñas ocultas hasta tener opiniones reales de clientes (ver Reviews.jsx).
// import Reviews from '../components/home/Reviews.jsx';
import Faq from '../components/home/Faq.jsx';
import DepotMap from '../components/home/DepotMap.jsx';
import FinalCta from '../components/home/FinalCta.jsx';
import '../components/home/Home.css';

export default function Home() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div ref={ref}>
      <Hero />
      <ValueProps />
      <Brands />
      <StoreSplit />
      {/* <Reviews /> */}
      <Faq />
      <DepotMap />
      <FinalCta />
    </div>
  );
}
