import HeroParticles from '../components/HeroParticles.jsx';

export default function PageHero({ title, lead, children }) {
  return (
    <section className="page-hero on-red">
      <div className="page-hero__bg" aria-hidden="true">
        <HeroParticles />
      </div>
      <div className="wrap page-hero__inner">
        <h1>{title}</h1>
        {lead && <p className="page-hero__lead">{lead}</p>}
        {children}
      </div>
      <svg className="page-hero__edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 L0 36 C 420 70, 900 0, 1440 24 L1440 60 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
