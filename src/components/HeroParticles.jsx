import Particles from './Particles.jsx';

// Fondo de partículas compartido por el hero del home y los de las páginas internas.
export default function HeroParticles() {
  return (
    <Particles
      particleColors={['#ffffff']}
      particleCount={370}
      particleSpread={12}
      speed={0.1}
      particleBaseSize={100}
      glow={0.4}
      twinkle={0.2}
      hoverEffect="attract"
      depthOfField={0.7}
      connections
      particleHoverFactor={1.5}
      hoverRadius={90}
      cameraDistance={34}
      variation={2}
      trail={0.72}
    />
  );
}
