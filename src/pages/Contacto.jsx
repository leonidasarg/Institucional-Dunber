import { useRef, useState } from 'react';
import useReveal from '../components/useReveal.js';
import PageHero from './PageHero.jsx';
import { SITE, DEPOSITS, waLink } from '../config.js';
import { IconWhatsApp, IconMail, IconArrow } from '../components/Icons.jsx';
import './pages.css';

const EMPTY = { nombre: '', negocio: '', tipo: '', localidad: '', telefono: '', email: '', mensaje: '' };

const TIPOS = ['Kiosco', 'Supermercado', 'Almacén', 'Restaurant', 'Otro'];

const FIELD_ORDER = ['nombre', 'negocio', 'tipo', 'localidad', 'telefono', 'email', 'mensaje'];

function checkField(k, raw) {
  const v = raw.trim();
  switch (k) {
    case 'nombre':
      return v ? '' : 'Escribí tu nombre.';
    case 'tipo':
      return raw ? '' : 'Elegí qué tipo de negocio tenés.';
    case 'localidad':
      return v ? '' : 'Contanos en qué localidad está tu negocio.';
    case 'telefono':
      return /^[\d\s()+-]{8,}$/.test(v) ? '' : 'Ingresá el teléfono con código de área.';
    case 'email':
      return !v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Revisá el email: parece incompleto.';
    case 'mensaje':
      return v ? '' : 'Escribí tu consulta.';
    default:
      return '';
  }
}

export default function Contacto() {
  const ref = useRef(null);
  useReveal(ref);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | loading | done

  // Los errores aparecen recién cuando la persona terminó con un campo (al salir de él),
  // no mientras escribe. Una vez marcado, el error se actualiza en vivo hasta corregirse.
  const touched = useRef(new Set());
  const setFieldError = (k, msg) =>
    setErrors((prev) => {
      if ((prev[k] || '') === (msg || '')) return prev;
      const next = { ...prev };
      if (msg) next[k] = msg;
      else delete next[k];
      return next;
    });

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    // El select no tiene "escribir": elegir una opción ya es terminar la interacción
    if (k === 'tipo') touched.current.add(k);
    if (touched.current.has(k)) setFieldError(k, checkField(k, value));
  };
  const blur = (k) => () => {
    touched.current.add(k);
    setFieldError(k, checkField(k, form[k]));
  };

  const validate = () => {
    const e = {};
    for (const k of FIELD_ORDER) {
      touched.current.add(k);
      const msg = checkField(k, form[k]);
      if (msg) e[k] = msg;
    }
    setErrors(e);
    // Lleva el foco al primer campo con error para que se pueda corregir enseguida
    const first = FIELD_ORDER.find((k) => e[k]);
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !first;
  };

  // Por ahora la consulta se envía por WhatsApp con los datos ya cargados.
  // Cuando esté configurado el mail, se puede sumar el envío a SITE.email acá.
  const buildMessage = () =>
    [
      'Hola Dunber, quiero ser cliente.',
      `*Nombre:* ${form.nombre.trim()}`,
      form.negocio.trim() && `*Negocio:* ${form.negocio.trim()}`,
      `*Tipo de cliente:* ${form.tipo}`,
      `*Localidad:* ${form.localidad.trim()}`,
      `*Teléfono:* ${form.telefono.trim()}`,
      form.email.trim() && `*Email:* ${form.email.trim()}`,
      `*Consulta:* ${form.mensaje.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

  const submit = (ev) => {
    ev.preventDefault();
    if (phase !== 'idle' || !validate()) return;
    const url = waLink(buildMessage());
    setSent(false);
    setPhase('loading');
    // Círculo "pensando" → check → abre WhatsApp
    setTimeout(() => setPhase('done'), 1300);
    setTimeout(() => {
      // Sin 'noopener' en los features: con él window.open devuelve null y no se puede detectar un bloqueo
      const win = window.open(url, '_blank');
      if (win) win.opener = null;
      else window.location.href = url;
      setSent(true);
    }, 2000);
    setTimeout(() => setPhase('idle'), 4200);
  };

  const field = (k, label, props = {}) => (
    <div className={`field ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {props.as === 'select' ? (
        <select id={`f-${k}`} className={form[k] ? '' : 'is-empty'} value={form[k]} onChange={set(k)} onBlur={blur(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined}>
          <option value="" disabled>
            Elegí una opción
          </option>
          {props.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : props.as === 'textarea' ? (
        <textarea id={`f-${k}`} value={form[k]} onChange={set(k)} onBlur={blur(k)} rows={5} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} placeholder={props.placeholder} />
      ) : (
        <input id={`f-${k}`} value={form[k]} onChange={set(k)} onBlur={blur(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      )}
      {errors[k] && <p className="field__error" id={`e-${k}`}>{errors[k]}</p>}
    </div>
  );

  return (
    <div ref={ref}>
      <PageHero title="Contacto" lead="¿Querés ser cliente o tenés una consulta? Escribinos y te respondemos en el día." />

      <section className="section contact">
        <div className="wrap contact__grid">
          <form id="formulario" className="contact__form reveal" onSubmit={submit} noValidate>
            <h2>Dejanos tu consulta</h2>
            <div className="contact__row">
              {field('nombre', 'Nombre y apellido', { autoComplete: 'name', placeholder: 'Ej: María Pérez' })}
              {field('negocio', 'Nombre del negocio (opcional)', { autoComplete: 'organization', placeholder: 'Ej: Almacén Don José' })}
            </div>
            {field('tipo', 'Tipo de cliente', { as: 'select', options: TIPOS })}
            <div className="contact__row">
              {field('localidad', 'Localidad', { autoComplete: 'address-level2', placeholder: 'Ej: Chamical' })}
              {field('telefono', 'Teléfono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: 'Ej: 380 4123456' })}
            </div>
            {field('email', 'Email (opcional)', { type: 'email', autoComplete: 'email', placeholder: 'tu@email.com' })}
            {field('mensaje', 'Consulta', { as: 'textarea', placeholder: 'Contanos qué necesitás' })}

            <div className="contact__actions">
              <button
                className={`btn send-btn is-${phase}`}
                type="submit"
                aria-busy={phase === 'loading'}
                aria-label={phase === 'idle' ? undefined : phase === 'loading' ? 'Enviando' : 'Enviado'}
              >
                <span className="send-btn__label">
                  Enviar <IconArrow />
                </span>
                <svg className="send-btn__icon" viewBox="0 0 52 52" aria-hidden="true">
                  <circle className="send-btn__ring" cx="26" cy="26" r="21" />
                  <path className="send-btn__check" d="M14 27 L22.5 35.5 L39 17" />
                </svg>
              </button>
              <p className="contact__hint">Se abre WhatsApp con tu consulta lista para mandar.</p>
            </div>
            <div aria-live="polite">
              {sent && (
                <p className="contact__msg is-ok">
                  ¡Listo! Terminá de enviar el mensaje en WhatsApp. Si no se abrió,{' '}
                  <a href={waLink(buildMessage())} target="_blank" rel="noopener noreferrer">
                    tocá acá para enviar la consulta
                  </a>
                  .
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
