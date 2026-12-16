import ContactForm from '../ContactForm.jsx';

export default function FinalCta() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="wrap reveal">
        <h2 id="cta-title">
          ¿Listo para hacer <em>crecer</em> tu negocio?
        </h2>
        <p className="lead">Dejanos tus datos y un vendedor de tu zona te contacta para darte de alta.</p>
        <ContactForm variant="short" id="formulario-inicio" title="" className="cta__form" />
      </div>
    </section>
  );
}
