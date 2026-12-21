import { useRef, useState } from 'react';
import { waLink } from '../config.js';
import { track } from '../lib/track.js';
import { sendLead } from '../lib/lead.js';
import { IconArrow } from './Icons.jsx';
import './ContactForm.css';

const TIPOS = ['Kiosco', 'Supermercado', 'Almacén', 'Restaurant', 'Otro'];

// Campos de cada versión, en el orden en que aparecen (sirve para llevar el foco al primer error)
const FIELDS = {
  full: ['nombre', 'negocio', 'tipo', 'localidad', 'telefono', 'email', 'mensaje'],
  short: ['nombre', 'telefono', 'email', 'mensaje'],
};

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

/**
 * Formulario de contacto. La consulta se envía por WhatsApp con los datos ya cargados.
 * - variant="full": todos los campos (página Contacto).
 * - variant="short": solo nombre, teléfono, email y consulta (inicio).
 * `id` identifica el formulario (ancla) y prefija los ids de los campos para que no se repitan.
 */
export default function ContactForm({ variant = 'full', id = 'formulario', title = 'Dejanos tu consulta', className = '' }) {
  const order = FIELDS[variant];
  const [form, setForm] = useState(() => Object.fromEntries(order.map((k) => [k, ''])));
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | loading | done
  // Campo trampa para robots: una persona no lo ve ni lo completa
  const trap = useRef(null);
  const fid = (k) => `${id}-${k}`;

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
    for (const k of order) {
      touched.current.add(k);
      const msg = checkField(k, form[k]);
      if (msg) e[k] = msg;
    }
    setErrors(e);
    // Lleva el foco al primer campo con error para que se pueda corregir enseguida
    const first = order.find((k) => e[k]);
    if (first) document.getElementById(fid(first))?.focus();
    return !first;
  };

  const buildMessage = () => {
    const v = (k) => (form[k] || '').trim();
    return [
      'Hola Dunber, quiero ser cliente.',
      `*Nombre:* ${v('nombre')}`,
      v('negocio') && `*Negocio:* ${v('negocio')}`,
      form.tipo && `*Tipo de cliente:* ${form.tipo}`,
      v('localidad') && `*Localidad:* ${v('localidad')}`,
      `*Teléfono:* ${v('telefono')}`,
      v('email') && `*Email:* ${v('email')}`,
      `*Consulta:* ${v('mensaje')}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (phase !== 'idle' || !validate()) return;
    const url = waLink(buildMessage());
    track('generate_lead', { form: 'contacto', tipo_cliente: form.tipo || '', localidad: form.localidad || '' });
    // La consulta queda guardada en el CRM; WhatsApp se abre igual aunque el CRM no conteste.
    sendLead({
      ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])),
      form: variant === 'full' ? 'contacto' : 'inicio',
      sitio_web: trap.current?.value || '',
    });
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

  const field = (k, label, props = {}) => {
    const common = {
      id: fid(k),
      value: form[k],
      onChange: set(k),
      onBlur: blur(k),
      'aria-invalid': !!errors[k],
      'aria-describedby': errors[k] ? `${fid(k)}-error` : undefined,
    };
    return (
      <div className={`field ${errors[k] ? 'has-error' : ''}`}>
        <label htmlFor={fid(k)}>{label}</label>
        {props.as === 'select' ? (
          <select {...common} className={form[k] ? '' : 'is-empty'}>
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
          <textarea {...common} rows={variant === 'short' ? 4 : 5} placeholder={props.placeholder} />
        ) : (
          <input {...common} {...props} />
        )}
        {errors[k] && (
          <p className="field__error" id={`${fid(k)}-error`}>
            {errors[k]}
          </p>
        )}
      </div>
    );
  };

  const nombre = field('nombre', 'Nombre y apellido', { autoComplete: 'name', placeholder: 'Ej: María Pérez' });
  const telefono = field('telefono', 'Teléfono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: 'Ej: 380 4123456' });
  const email = field('email', 'Email (opcional)', { type: 'email', autoComplete: 'email', placeholder: 'tu@email.com' });
  const mensaje = field('mensaje', 'Consulta', { as: 'textarea', placeholder: 'Contanos qué necesitás' });

  return (
    <form id={id} className={`contact__form ${className}`} onSubmit={submit} noValidate>
      {title && <h2>{title}</h2>}
      {variant === 'full' ? (
        <>
          <div className="contact__row">
            {nombre}
            {field('negocio', 'Nombre del negocio (opcional)', { autoComplete: 'organization', placeholder: 'Ej: Almacén Don José' })}
          </div>
          {field('tipo', 'Tipo de cliente', { as: 'select', options: TIPOS })}
          <div className="contact__row">
            {field('localidad', 'Localidad', { autoComplete: 'address-level2', placeholder: 'Ej: Chamical' })}
            {telefono}
          </div>
          {email}
          {mensaje}
        </>
      ) : (
        <>
          <div className="contact__row">
            {nombre}
            {telefono}
          </div>
          {email}
          {mensaje}
        </>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor={fid('sitio_web')}>No completar</label>
        <input id={fid('sitio_web')} ref={trap} name="sitio_web" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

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
  );
}
