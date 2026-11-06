import { useEffect, useRef } from 'react';
import './Particles.css';

/*
  Fondo de partículas 3D con seguimiento del mouse.
  Misma API de props que el componente <Particles /> de React Bits (variante JS-CSS),
  reescrito en Canvas 2D para no depender de WebGL.
*/
const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export default function Particles({
  particleColors = ['#ffffff'],
  particleCount = 200,
  particleSpread = 10,
  speed = 0.1,
  particleBaseSize = 100,
  glow = 0.4,
  twinkle = 0.2,
  moveParticlesOnHover = false,
  hoverEffect = 'attract',
  depthOfField = 0.5,
  connections = false,
  particleHoverFactor = 1,
  hoverRadius = 90,
  cameraDistance = 20,
  variation = 1,
  trail = 0,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    // Con "reducir movimiento" activado se dibuja un único cuadro estático (sin rotación,
    // titileo, estela ni seguimiento del mouse). Se respeta también si el usuario cambia
    // la preferencia con la página abierta.
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = motionQuery.matches;
    const colors = particleColors.map(hexToRgb);
    const isSmall = window.innerWidth < 700;
    const count = isSmall ? Math.round(particleCount * 0.45) : particleCount;

    // Sprite pre-renderizado del brillo para no usar shadowBlur por partícula
    const sprites = colors.map(([r, g, b]) => {
      const s = document.createElement('canvas');
      const size = 64;
      s.width = s.height = size;
      const c = s.getContext('2d');
      const grd = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
      grd.addColorStop(0.22, `rgba(${r},${g},${b},0.95)`);
      grd.addColorStop(0.3, `rgba(${r},${g},${b},${0.35 * glow + 0.05})`);
      grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = grd;
      c.fillRect(0, 0, size, size);
      return s;
    });

    const particles = Array.from({ length: count }, () => {
      // distribución dentro de una esfera
      let x, y, z, d;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        d = x * x + y * y + z * z;
      } while (d > 1 || d === 0);
      const r = Math.cbrt(Math.random());
      const len = Math.sqrt(d);
      return {
        x: (x / len) * r * particleSpread,
        y: (y / len) * r * particleSpread,
        z: (z / len) * r * particleSpread,
        ox: 0,
        oy: 0,
        size: 1 + variation * 0.35 * (Math.random() - 0.5),
        phase: Math.random() * Math.PI * 2,
        tw: 0.6 + Math.random() * 1.4,
        c: Math.floor(Math.random() * colors.length),
        sx: 0,
        sy: 0,
        sr: 0,
        a: 1,
      };
    });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const mouse = { x: 0, y: 0, nx: 0, ny: 0, tnx: 0, tny: 0, inside: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Cambiar el tamaño del canvas lo borra: sin animación hay que redibujar el cuadro fijo.
      if (reduce) drawStill();
    };

    const onMove = (e) => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.inside = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height;
      mouse.tnx = (mouse.x / rect.width) * 2 - 1;
      mouse.tny = (mouse.y / rect.height) * 2 - 1;
    };
    const onLeave = () => {
      mouse.inside = false;
    };

    let t = 0;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!reduce) t += dt * 0.001 * speed;

      mouse.nx += (mouse.tnx - mouse.nx) * 0.05;
      mouse.ny += (mouse.tny - mouse.ny) * 0.05;

      if (trail > 0 && !reduce) {
        // Estela: en vez de borrar todo, se desvanece el cuadro anterior
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.fillStyle = `rgba(0,0,0,${1 - trail})`;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        ctx.clearRect(0, 0, w, h);
      }
      const cx = w / 2;
      const cy = h / 2;
      const rotY = t * 0.6;
      const rotX = Math.sin(t * 0.4) * 0.2;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const shiftX = moveParticlesOnHover ? -mouse.nx * particleHoverFactor * 1.2 : 0;
      const shiftY = moveParticlesOnHover ? -mouse.ny * particleHoverFactor * 1.2 : 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // ondulación suave
        const wob = Math.sin(t * 2 + p.phase) * 0.35;
        let x = p.x + wob;
        let y = p.y + Math.cos(t * 1.6 + p.phase) * 0.35;
        let z = p.z;
        // rotación
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const depth = cameraDistance + z2;
        const k = cameraDistance / depth / particleSpread;
        let sx = cx + (x1 + shiftX) * k * w * 0.62;
        let sy = cy + (y1 + shiftY) * k * h * 0.62;

        // efecto hover local
        if (mouse.inside && hoverEffect !== 'none') {
          const dx = mouse.x - sx;
          const dy = mouse.y - sy;
          const dist = Math.hypot(dx, dy);
          const rad = hoverRadius * 1.6;
          if (dist < rad) {
            const f = (1 - dist / rad) ** 2 * particleHoverFactor;
            const dir = hoverEffect === 'repel' ? -1 : 1;
            p.ox += (dx * f * 0.55 * dir - p.ox) * 0.12;
            p.oy += (dy * f * 0.55 * dir - p.oy) * 0.12;
          } else {
            p.ox *= 0.92;
            p.oy *= 0.92;
          }
        } else {
          p.ox *= 0.92;
          p.oy *= 0.92;
        }
        sx += p.ox;
        sy += p.oy;

        // profundidad de campo: lejos = más tenue y difuso
        const nd = (z2 + particleSpread) / (particleSpread * 2); // 0 cerca, 1 lejos
        const dof = 1 - nd * depthOfField;
        const tw = reduce ? 1 - twinkle * 0.5 : 1 - twinkle * (0.5 + 0.5 * Math.sin(t * 18 * p.tw + p.phase));
        p.sx = sx;
        p.sy = sy;
        p.sr = Math.max(0.6, (particleBaseSize / depth) * p.size * (1 + nd * depthOfField * 0.6));
        p.a = Math.max(0.08, dof * tw);
        p.depth = depth;
      }

      if (connections) {
        const maxD = isSmall ? 70 : 95;
        const maxD2 = maxD * maxD;
        ctx.lineWidth = 0.6;
        const [r, g, b] = colors[0];
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const bb = particles[j];
            const dx = a.sx - bb.sx;
            if (dx > maxD || dx < -maxD) continue;
            const dy = a.sy - bb.sy;
            if (dy > maxD || dy < -maxD) continue;
            const d2 = dx * dx + dy * dy;
            if (d2 < maxD2) {
              let alpha = (1 - d2 / maxD2) * 0.22 * Math.min(a.a, bb.a);
              if (mouse.inside) {
                const md = Math.hypot(mouse.x - a.sx, mouse.y - a.sy);
                if (md < hoverRadius * 1.6) alpha *= 2.6;
              }
              ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(bb.sx, bb.sy);
              ctx.stroke();
            }
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const s = p.sr * (2.2 + glow * 3);
        ctx.globalAlpha = p.a;
        ctx.drawImage(sprites[p.c], p.sx - s / 2, p.sy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      if (visible && !reduce) raf = requestAnimationFrame(frame);
    };

    function drawStill() {
      if (!w || !h) return;
      mouse.inside = false;
      particles.forEach((p) => {
        p.ox = 0;
        p.oy = 0;
      });
      frame(performance.now());
    }

    const onMotionChange = (e) => {
      reduce = e.matches;
      cancelAnimationFrame(raf);
      if (reduce) {
        drawStill();
      } else if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    motionQuery.addEventListener?.('change', onMotionChange);
    raf = requestAnimationFrame(frame);

    return () => {
      motionQuery.removeEventListener?.('change', onMotionChange);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} className={`particles ${className}`} aria-hidden="true" />;
}
