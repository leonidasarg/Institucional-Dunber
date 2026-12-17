import { useRef, useState } from 'react';
import { waLink } from '../config.js';
import { IconArrow } from './Icons.jsx';
import './ContactForm.css';

const LEADS_ENDPOINT = '/api/lead.php';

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
 * Formulario de contacto. La consulta se guarda en la base de leads y llega por mail al equipo;
 * si el servidor no responde, se abre WhatsApp con los datos ya cargados.
 * - variant="full": todos los campos (página Contacto).
 * - variant="short": solo nombre, teléfono, email y consulta (inicio).
 * `id` identifica el formulario (ancla) y prefija los ids de los campos para que no se repitan.
 */
export default function ContactForm({ variant = 'full', id = 'formulario', title = 'Dejanos tu consulta', className = '' }) {
  const order = FIELDS[variant];
  const [form, setForm] = useState(() => Object.fromEntries(order.map((k) => [k, ''])));
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null); // null | saved | whatsapp | limit
  const honeypot = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle | loading | done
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

  // Guarda el lead en la base y avisa por mail (public/api/lead.php).
  // Si el servidor no responde, se usa WhatsApp como respaldo para no perder la consulta.
  const sendLead = async () => {
    const payload = { origen: variant === 'short' ? 'inicio' : 'contacto', website: honeypot.current?.value || '' };
    for (const k of order) payload[k] = form[k].trim();
    const res = await fetch(LEADS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  };

  const openWhatsApp = () => {
    const url = waLink(buildMessage());
    // Sin 'noopener' en los features: con él window.open devuelve null y no se puede detectar un bloqueo
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (phase !== 'idle' || !validate()) return;
    setSent(null);
    setPhase('loading');
    const started = Date.now();
    let result;
    try {
      result = await sendLead();
    } catch {
      result = { status: 0, data: {} };
    }
    // Deja ver el círculo "pensando" al menos un momento
    await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started))));

    if (result.status === 422 && result.data.errors) {
      setPhase('idle');
      setErrors(result.data.errors);
      const first = order.find((k) => result.data.errors[k]);
      if (first) document.getElementById(fid(first))?.focus();
      return;
    }
    setPhase('done');
    if (result.data.ok) {
      setSent('saved');
      setForm(Object.fromEntries(order.map((k) => [k, ''])));
      touched.current.clear();
    } else if (result.status === 429) {
      setSent('limit');
    } else {
      // Falla del servidor o sin conexión: la consulta sale por WhatsApp
      setTimeout(() => {
        openWhatsApp();
        setSent('whatsapp');
      }, 600);
    }
    setTimeout(() => setPhase('idle'), 2600);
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
        <p className="contact__hint">Te respondemos en el día por teléfono o WhatsApp.</p>
      </div>
      {/* Campo trampa para bots: invisible para las personas y los lectores de pantalla */}
      <div className="contact__hp" aria-hidden="true">
        <label htmlFor={fid('website')}>No completar</label>
        <input id={fid('website')} name="website" ref={honeypot} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div aria-live="polite">
        {sent === 'saved' && (
          <p className="contact__msg is-ok">
            ¡Recibimos tu consulta! Te contactamos en el día. Si preferís,{' '}
            <a href={waLink()} target="_blank" rel="noopener noreferrer">
              escribinos por WhatsApp
            </a>
            .
          </p>
        )}
        {sent === 'whatsapp' && (
          <p className="contact__msg is-ok">
            Terminá de enviar el mensaje en WhatsApp. Si no se abrió,{' '}
            <a href={waLink(buildMessage())} target="_blank" rel="noopener noreferrer">
              tocá acá para enviar la consulta
            </a>
            .
          </p>
        )}
        {sent === 'limit' && (
          <p className="contact__msg">
            Ya recibimos varias consultas seguidas.{' '}
            <a href={waLink(buildMessage())} target="_blank" rel="noopener noreferrer">
              Escribinos por WhatsApp
            </a>{' '}
            y te respondemos enseguida.
          </p>
        )}
      </div>
    </form>
  );
}
