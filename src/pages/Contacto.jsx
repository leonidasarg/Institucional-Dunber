import { useRef } from 'react';
import useReveal from '../components/useReveal.js';
import PageHero from './PageHero.jsx';
import ContactForm from '../components/ContactForm.jsx';
import { SITE, DEPOSITS, waLink } from '../config.js';
import { IconWhatsApp, IconMail } from '../components/Icons.jsx';
import './pages.css';

export default function Contacto() {
  const ref = useRef(null);
  useReveal(ref);

  return (
    <div ref={ref}>
      <PageHero title="Contacto" lead="¿Querés ser cliente o tenés una consulta? Escribinos y te respondemos en el día." />

      <section className="section contact">
        <div className="wrap contact__grid">
          <ContactForm className="reveal" />

          <aside className="contact__aside reveal">
            <a className="contact__channel" href={waLink()} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp />
              <span>
                <strong>WhatsApp</strong>
                {SITE.whatsappDisplay}
              </span>
            </a>
            <a className="contact__channel" href={`mailto:${SITE.email}`}>
              <IconMail />
              <span>
                <strong>Email</strong>
                {SITE.email}
              </span>
            </a>
            <div className="contact__depots">
              <h3>Depósitos</h3>
              <ul>
                {DEPOSITS.map((d) => (
                  <li key={d.id}>
                    <strong>{d.name}</strong>
                    <span>{d.zone}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
