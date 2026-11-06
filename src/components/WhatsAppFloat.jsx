import { IconWhatsApp } from './Icons.jsx';
import { waLink } from '../config.js';
import './WhatsAppFloat.css';

export default function WhatsAppFloat() {
  return (
    <a
      className="wa-float"
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
    >
      <IconWhatsApp />
      <span className="wa-float__label">¿Hablamos?</span>
    </a>
  );
}
