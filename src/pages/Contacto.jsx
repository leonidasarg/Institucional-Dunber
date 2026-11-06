import { useRef, useState } from 'react';
import useReveal from '../components/useReveal.js';
import PageHero from './PageHero.jsx';
import { SITE, DEPOSITS, waLink } from '../config.js';
import { IconWhatsApp, IconMail, IconArrow } from '../components/Icons.jsx';
import './pages.css';

const EMPTY = { nombre: '', negocio: '', localidad: '', telefono: '', email: '', mensaje: '' };

export default function Contacto() {
  const ref = useRef(null);
  useReveal(ref);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | ok | error

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'Escribí tu nombre.';
    if (!form.localidad.trim()) e.localidad = 'Contanos en qué localidad está tu negocio.';
    if (!/^[\d\s()+-]{8,}$/.test(form.telefono.trim())) e.telefono = 'Ingresá un teléfono con código de área, por ejemplo 380 4123456.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Revisá el email: parece incompleto.';
    if (!form.mensaje.trim()) e.mensaje = 'Escribí tu consulta.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    try {
      // Envío por FormSubmit: la primera vez llega un mail a SITE.email para activar el formulario.
      const res = await fetch(`https://formsubmit.co/ajax/${SITE.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Nueva consulta web: ${form.nombre} (${form.localidad})`,
          _template: 'table',
          ...form,
        }),
      });
      if (!res.ok) throw new Error('send');
      setStatus('ok');
      setForm(EMPTY);
    } catch {
      setStatus('error');
    }
  };

  const waFromForm = waLink(
    `Hola Dunber, soy ${form.nombre || '...'}${form.negocio ? ` de ${form.negocio}` : ''}${form.localidad ? ` (${form.localidad})` : ''}. ${form.mensaje}`
  );

  const field = (k, label, props = {}) => (
    <div className={`field ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {props.as === 'textarea' ? (
        <textarea id={`f-${k}`} value={form[k]} onChange={set(k)} rows={5} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} placeholder={props.placeholder} />
      ) : (
        <input id={`f-${k}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      )}
      {errors[k] && <p className="field__error" id={`e-${k}`}>{errors[k]}</p>}
    </div>
  );

  return (
    <div ref={ref}>
      <PageHero title="Contacto" lead="¿Querés ser cliente o tenés una consulta? Escribinos y te respondemos en el día." />

      <section className="section contact">
        <div className="wrap contact__grid">
          <form className="contact__form reveal" onSubmit={submit} noValidate>
            <h2>Dejanos tu consulta</h2>
            <div className="contact__row">
              {field('nombre', 'Nombre y apellido', { autoComplete: 'name', placeholder: 'Ej: María Pérez' })}
              {field('negocio', 'Nombre del negocio (opcional)', { autoComplete: 'organization', placeholder: 'Ej: Almacén Don José' })}
            </div>
            <div className="contact__row">
              {field('localidad', 'Localidad', { autoComplete: 'address-level2', placeholder: 'Ej: Chamical' })}
              {field('telefono', 'Teléfono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: 'Ej: 380 4123456' })}
            </div>
            {field('email', 'Email (opcional)', { type: 'email', autoComplete: 'email', placeholder: 'tu@email.com' })}
            {field('mensaje', 'Consulta', { as: 'textarea', placeholder: 'Contanos qué necesitás' })}

            <div className="contact__actions">
              <button className="btn" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Enviando…' : 'Enviar consulta'} <IconArrow />
              </button>
              <a className="btn btn--wa" href={waFromForm} target="_blank" rel="noopener noreferrer">
                <IconWhatsApp /> Enviar por WhatsApp
              </a>
            </div>
            <div aria-live="polite">
              {status === 'ok' && <p className="contact__msg is-ok">¡Gracias! Recibimos tu consulta y te contactamos a la brevedad.</p>}
              {status === 'error' && (
                <p className="contact__msg is-error">
                  No pudimos enviar el formulario. Probá de nuevo o escribinos directo por WhatsApp.
                </p>
              )}
            </div>
          </form>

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
