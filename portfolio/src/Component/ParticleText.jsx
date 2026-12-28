import { useEffect, useRef } from 'react';
import './ParticleText.css';

const DEFAULT_PALETTE = [
  { r: 255, g: 251, b: 230 }, // crisp sunlit cream
  { r: 255, g: 224, b: 102 }, // bright golden amber
  { r: 255, g: 158, b: 61 },  // vivid tangerine sunset
  { r: 255, g: 92, b: 119 },  // bright coral rose
  { r: 244, g: 114, b: 182 }, // warm magenta glow
];

function createGlowSprites(palette) {
  return palette.map(({ r, g, b }) => {
    const off = document.createElement('canvas');
    const size = 32;
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const half = size / 2;
    const grad = octx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 252, 238, 1)');
    grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 1)`);
    grad.addColorStop(0.64, `rgba(${r}, ${g}, ${b}, 0.55)`);
    grad.addColorStop(0.86, `rgba(${r}, ${g}, ${b}, 0.12)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    return off;
  });
}

function fitAndMeasureText(ctx, text, width, height, align = 'center') {
  const isLeft = align === 'left' || align === 'start';
  const padX = isLeft ? 8 : 0;
  const maxWidth = isLeft ? width * 0.94 - padX : width * 0.92;

  let fontSize = Math.min(height * 0.72, Math.max(24, width * 0.19));
  const fontFamily = "'Poppins', 'Segoe UI', system-ui, sans-serif";

  const applyFont = (size) => {
    ctx.font = `700 ${size}px ${fontFamily}`;
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = `${Math.max(2, Math.round(size * 0.06))}px`;
    }
  };

  applyFont(fontSize);
  while (fontSize > 16 && ctx.measureText(text).width > maxWidth) {
    fontSize -= 2;
    applyFont(fontSize);
  }

  ctx.textAlign = isLeft ? 'left' : 'center';
  ctx.textBaseline = 'middle';
  return { drawX: isLeft ? padX : width / 2, drawY: height / 2 };
}

function sampleTextTargets(text, width, height, paletteLength, align = 'center') {
  if (width < 12 || height < 12 || !text) return [];

  const offscreen = document.createElement('canvas');
  offscreen.width = Math.floor(width);
  offscreen.height = Math.floor(height);
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];

  octx.clearRect(0, 0, offscreen.width, offscreen.height);
  octx.fillStyle = '#ffffff';
  const { drawX, drawY } = fitAndMeasureText(octx, text, width, height, align);
  octx.fillText(text, drawX, drawY);

  const imageData = octx.getImageData(0, 0, offscreen.width, offscreen.height).data;
  const step = 2;
  const points = [];

  for (let y = 0; y < offscreen.height; y += step) {
    for (let x = 0; x < offscreen.width; x += step) {
      const idx = (y * offscreen.width + x) * 4 + 3;
      if (imageData[idx] > 155) {
        const nx = x / Math.max(1, width);
        const ny = y / Math.max(1, height);
        const colorProgress = Math.min(0.999, Math.max(0, nx * 0.72 + ny * 0.28));
        const colorIndex = Math.floor(colorProgress * paletteLength);
        points.push({
          x,
          y,
          colorIndex,
        });
      }
    }
  }

  // Cap particle count for consistent 60fps across all viewports
  const maxParticles = width < 480 ? 1800 : 3400;
  if (points.length > maxParticles) {
    const stride = points.length / maxParticles;
    const sampled = [];
    for (let i = 0; i < maxParticles; i++) {
      sampled.push(points[Math.floor(i * stride)]);
    }
    return sampled;
  }

  return points;
}

const ParticleText = ({
  text = 'RITIK RAJ',
  palette = DEFAULT_PALETTE,
  paused = false,
  scrollDisperseRef = null,
  className = '',
  ariaLabel,
  onClick,
}) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const stateRef = useRef({
    particles: [],
    width: 0,
    height: 0,
    dpr: 1,
    align: 'center',
    pointer: { x: -9999, y: -9999, active: false },
    burst: 0,
    isVisible: true,
    reducedMotion: false,
    text,
    paused,
  });

  stateRef.current.paused = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = createGlowSprites(palette);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.reducedMotion = motionQuery.matches;

    const getComputedAlign = () => {
      const ta = getComputedStyle(wrap).textAlign;
      return ta === 'left' || ta === 'start' ? 'left' : 'center';
    };

    const buildTargets = (nextText, scatterImpulse = 0) => {
      const state = stateRef.current;
      state.text = nextText;
      const align = getComputedAlign();
      state.align = align;
      const targets = sampleTextTargets(nextText, state.width, state.height, palette.length, align);
      const existing = state.particles;
      const nextParticles = [];

      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        const prev = existing[i];
        const angle = Math.random() * Math.PI * 2;
        const speed = scatterImpulse * (0.5 + Math.random() * 1.1);

        if (prev) {
          prev.ox = target.x;
          prev.oy = target.y;
          prev.colorIndex = target.colorIndex;
          prev.exiting = false;
          prev.vx += Math.cos(angle) * speed;
          prev.vy += Math.sin(angle) * speed - scatterImpulse * 0.25;
          nextParticles.push(prev);
        } else {
          const spawnRadius = Math.max(state.width, state.height) * 0.35;
          nextParticles.push({
            x: state.width / 2 + Math.cos(angle) * spawnRadius * Math.random(),
            y: state.height / 2 + Math.sin(angle) * spawnRadius * Math.random(),
            ox: target.x,
            oy: target.y,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            size: state.width < 480 ? 1.1 + Math.random() * 0.35 : 1.3 + Math.random() * 0.42,
            alpha: 0,
            phase: Math.random() * Math.PI * 2,
            driftSeed: (Math.random() - 0.5) * 2,
            colorIndex: target.colorIndex,
            exiting: false,
          });
        }
      }

      // Gracefully disperse surplus particles upward like embers
      for (let i = targets.length; i < existing.length; i++) {
        const extra = existing[i];
        if (!extra.exiting) {
          extra.exiting = true;
          extra.vx += (Math.random() - 0.5) * 2.5;
          extra.vy -= 1.5 + Math.random() * 2;
        }
        if (extra.alpha > 0.04) {
          nextParticles.push(extra);
        }
      }

      state.particles = nextParticles;
    };

    const drawStaticFallback = () => {
      const state = stateRef.current;
      const { width, height, dpr } = state;
      if (width < 12 || height < 12) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const align = getComputedAlign();
      const { drawX, drawY } = fitAndMeasureText(ctx, state.text, width, height, align);

      const grad = ctx.createLinearGradient(0, 0, width, height * 0.6);
      grad.addColorStop(0, '#FFF3B0');
      grad.addColorStop(0.35, '#FFD166');
      grad.addColorStop(0.7, '#FF6B4A');
      grad.addColorStop(1, '#FF2E63');

      ctx.fillStyle = grad;
      ctx.fillText(state.text, drawX, drawY);
    };

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextAlign = getComputedAlign();

      if (
        width === stateRef.current.width &&
        height === stateRef.current.height &&
        nextAlign === stateRef.current.align
      ) {
        return;
      }

      stateRef.current.width = width;
      stateRef.current.height = height;
      stateRef.current.dpr = dpr;
      stateRef.current.align = nextAlign;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      if (stateRef.current.reducedMotion) {
        drawStaticFallback();
      } else {
        buildTargets(stateRef.current.text, 0);
      }
    };

    syncSize();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!stateRef.current.reducedMotion) {
          buildTargets(stateRef.current.text, 0);
        } else {
          drawStaticFallback();
        }
      });
    }

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(wrap);

    const handleMotionChange = (e) => {
      stateRef.current.reducedMotion = e.matches;
      if (e.matches) {
        drawStaticFallback();
      } else {
        buildTargets(stateRef.current.text, 0);
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    let rafId = 0;
    let tick = 0;

    const animate = () => {
      const state = stateRef.current;
      rafId = requestAnimationFrame(animate);

      if (state.reducedMotion || !state.isVisible || document.hidden) return;

      const { width, height, dpr, pointer, particles } = state;
      if (width < 12 || height < 12) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!state.paused) {
        tick += 0.032;
      }

      const disperse = scrollDisperseRef ? Math.min(1, Math.max(0, scrollDisperseRef.current)) : 0;
      const pointerRadius = width < 480 ? 64 : 92;
      const pointerRadiusSq = pointerRadius * pointerRadius;
      const spring = state.paused ? 0.16 : 0.11;
      const friction = 0.8;

      const kept = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (p.exiting) {
          p.vy -= 0.08;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha *= 0.9;
          if (p.alpha < 0.03) continue;
        } else {
          p.alpha = Math.min(1, p.alpha + 0.09);

          // Target coordinate shifted gently when scrollDisperse > 0
          const emberDriftX = disperse * p.driftSeed * 120;
          const emberDriftY = -disperse * (45 + Math.abs(p.driftSeed) * 140);
          const floatX = state.paused ? 0 : Math.cos(tick + p.phase) * 0.22;
          const floatY = state.paused ? 0 : Math.sin(tick * 1.15 + p.phase) * 0.22;

          const tx = p.ox + emberDriftX + floatX;
          const ty = p.oy + emberDriftY + floatY;

          p.vx += (tx - p.x) * spring;
          p.vy += (ty - p.y) * spring;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < pointerRadiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / pointerRadius) * 8.5;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          if (state.burst > 0.05) {
            const angle = p.phase * 4;
            p.vx += Math.cos(angle) * state.burst;
            p.vy += Math.sin(angle) * state.burst;
          }

          p.vx *= friction;
          p.vy *= friction;
          p.x += p.vx;
          p.y += p.vy;
        }

        const twinkle = state.paused ? 1 : 0.9 + 0.1 * Math.sin(tick * 1.6 + p.phase);
        const fadeOut = p.exiting ? 1 : Math.max(0.08, 1 - disperse * 0.85);
        ctx.globalAlpha = p.alpha * twinkle * fadeOut;

        const sprite = sprites[p.colorIndex] || sprites[1];
        const radius = p.size * 1.42;
        ctx.drawImage(sprite, p.x - radius, p.y - radius, radius * 2, radius * 2);

        kept.push(p);
      }

      ctx.globalAlpha = 1;
      state.burst *= 0.82;
      state.particles = kept;
    };

    rafId = requestAnimationFrame(animate);

    // Expose morph helper for text prop updates
    wrap.__morphText = (nextText) => {
      if (stateRef.current.reducedMotion) {
        stateRef.current.text = nextText;
        drawStaticFallback();
      } else {
        buildTargets(nextText, 3.6);
      }
    };

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
      delete wrap.__morphText;
    };
  }, [palette, scrollDisperseRef]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (wrap && typeof wrap.__morphText === 'function' && stateRef.current.text !== text) {
      wrap.__morphText(text);
    }
  }, [text]);

  const updatePointer = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    stateRef.current.pointer.x = e.clientX - rect.left;
    stateRef.current.pointer.y = e.clientY - rect.top;
    stateRef.current.pointer.active = true;
  };

  const clearPointer = () => {
    stateRef.current.pointer.active = false;
  };

  const handleCanvasClick = (e) => {
    if (!stateRef.current.reducedMotion) {
      stateRef.current.burst = 5.5;
    }
    if (onClick) onClick(e);
  };

  return (
    <div ref={wrapRef} className={`particle-text-wrap ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        className="particle-text-canvas"
        role="img"
        aria-label={ariaLabel || text}
        onPointerMove={updatePointer}
        onPointerDown={updatePointer}
        onPointerLeave={clearPointer}
        onPointerCancel={clearPointer}
        onClick={handleCanvasClick}
      />
    </div>
  );
};

export default ParticleText;
