import { useEffect, useRef } from 'react';
import './SunsetScrollBackground.css';

const STAR_COUNT = 75;

function createStars() {
  return Array.from({ length: STAR_COUNT }, (_, idx) => ({
    xFrac: ((idx * 73 + 19) % 100) / 100,
    yFrac: ((idx * 41 + 7) % 58) / 100,
    radius: 0.7 + ((idx * 17) % 10) / 8,
    phase: idx * 0.9,
    speed: 0.02 + ((idx * 13) % 7) * 0.004,
  }));
}

const SunsetScrollBackground = () => {
  const canvasRef = useRef(null);
  const progressBarRef = useRef(null);
  const sunRef = useRef(null);
  const goldenSkyRef = useRef(null);
  const crimsonSkyRef = useRef(null);
  const twilightSkyRef = useRef(null);
  const ridgeFarRef = useRef(null);
  const ridgeMidRef = useRef(null);
  const ridgeNearRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const supportsCssScrollTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

    let reducedMotion = motionQuery.matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars = createStars();
    let scrollProgress = 0;

    const computeScrollProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 1) return 0;
      return Math.min(1, Math.max(0, window.scrollY / scrollable));
    };

    const applyFallbackStyles = (p) => {
      if (supportsCssScrollTimeline || reducedMotion) return;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
      if (sunRef.current) {
        const sunX = 14 - p * 22;
        const sunY = 10 + p * 74;
        const sunScale = 1 + Math.sin(p * Math.PI) * 0.22 - p * 0.08;
        const sunOpacity = p > 0.78 ? Math.max(0.12, 1 - (p - 0.78) * 4) : 1;
        sunRef.current.style.transform = `translate3d(${sunX}vw, ${sunY}vh, 0) scale(${sunScale})`;
        sunRef.current.style.opacity = String(sunOpacity);
      }
      if (goldenSkyRef.current) {
        goldenSkyRef.current.style.opacity = String(Math.max(0, 1 - p * 1.8));
      }
      if (crimsonSkyRef.current) {
        crimsonSkyRef.current.style.opacity = String(Math.sin(Math.min(1, p * 1.25) * Math.PI));
      }
      if (twilightSkyRef.current) {
        twilightSkyRef.current.style.opacity = String(Math.max(0, (p - 0.25) * 1.33));
      }
      if (ridgeFarRef.current) {
        ridgeFarRef.current.style.transform = `translate3d(${p * -16}px, ${p * 14}px, 0)`;
      }
      if (ridgeMidRef.current) {
        ridgeMidRef.current.style.transform = `translate3d(${p * 22}px, ${p * 22}px, 0)`;
      }
      if (ridgeNearRef.current) {
        ridgeNearRef.current.style.transform = `translate3d(${p * -28}px, ${p * 30}px, 0)`;
      }
    };

    const onScroll = () => {
      scrollProgress = computeScrollProgress();
      applyFallbackStyles(scrollProgress);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      onScroll();
    };
    window.addEventListener('resize', handleResize);

    let count = 0;
    let rafId = 0;

    const drawFrame = (advance) => {
      ctx.clearRect(0, 0, width, height);
      count += advance;

      const p = scrollProgress;
      const sunCenterX = width * (0.64 - p * 0.22);
      const sunCenterY = height * (0.1 + p * 0.74) + Math.min(340, Math.max(190, width * 0.24)) * 0.5;
      const sunClearRadius = Math.min(260, Math.max(130, width * 0.16));

      // 1. Twinkling Twilight & Night Stars (emerge as the sun sets)
      const starVisibility = Math.min(1, Math.max(0.08, (p - 0.12) * 1.3));
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = s.xFrac * width;
        const sy = s.yFrac * height;
        const distToSun = Math.hypot(sx - sunCenterX, sy - sunCenterY);
        const sunMask = Math.min(1, Math.max(0, (distToSun - sunClearRadius * 0.55) / (sunClearRadius * 0.75)));
        if (sunMask <= 0.05) continue;

        const twinkle = 0.45 + 0.55 * Math.sin(count * s.speed * 25 + s.phase);
        const alpha = starVisibility * twinkle * 0.78 * sunMask;
        ctx.fillStyle = `rgba(255, 244, 214, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Sunset Ocean Particle Wave Reflection (below shoreline)
      const rows = width < 768 ? 14 : 20;
      const cols = width < 768 ? 34 : 56;
      const waveBaseY = height * 0.84;
      const waveStepX = width / (cols - 4);

      for (let i = 0; i < rows; i++) {
        const depth = i / rows;
        const rowY = waveBaseY + depth * (height * 0.17);
        const waveAmp = 4 + depth * 10;

        for (let j = 0; j < cols; j++) {
          const baseX = (j - 2) * waveStepX + (i % 2) * (waveStepX * 0.45);
          const wave =
            Math.sin(j * 0.24 + count + i * 0.35) * waveAmp +
            Math.cos(i * 0.45 - count * 0.75) * 3.5;
          const px = baseX;
          const py = rowY + wave * 0.5;

          const distFromSun = Math.abs(px - sunCenterX) / (width * 0.38);
          const sunGlint = Math.max(0, 1 - distFromSun);
          const duskFade = Math.max(0.25, 1 - p * 0.55);

          const r = Math.floor(46 + sunGlint * (210 * duskFade + 30));
          const g = Math.floor(40 + sunGlint * (145 * (1 - p * 0.55)));
          const b = Math.floor(110 + (1 - sunGlint) * 85 + sunGlint * (p * 90));
          const alpha = Math.min(0.85, (0.16 + depth * 0.35 + sunGlint * 0.42) * (0.7 + duskFade * 0.3));
          const size = Math.max(1, 1.05 + depth * 1.35 + sunGlint * 0.75);

          ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        drawFrame(0);
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      if (reducedMotion || document.hidden) return;
      drawFrame(0.032);
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(renderLoop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <>
      <div ref={progressBarRef} className="sunset-scroll-progress" aria-hidden="true" />

      <div className="sunset-backdrop" aria-hidden="true">
        <div ref={goldenSkyRef} className="sunset-sky-layer sky-golden" />
        <div ref={crimsonSkyRef} className="sunset-sky-layer sky-crimson" />
        <div ref={twilightSkyRef} className="sunset-sky-layer sky-twilight" />

        <div ref={sunRef} className="sunset-sun-orb">
          <div className="sunset-sun-core" />
        </div>

        <div ref={ridgeFarRef} className="sunset-ridge ridge-far">
          <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
            <path d="M0,180 C220,90 420,175 680,120 C940,65 1180,150 1440,95 L1440,240 L0,240 Z" />
          </svg>
        </div>

        <div ref={ridgeMidRef} className="sunset-ridge ridge-mid">
          <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
            <path d="M0,150 C190,110 370,180 590,125 C820,70 1060,170 1280,115 C1355,96 1405,112 1440,125 L1440,200 L0,200 Z" />
          </svg>
        </div>

        <div ref={ridgeNearRef} className="sunset-ridge ridge-near">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path d="M0,115 C240,142 460,82 740,120 C990,155 1210,94 1440,128 L1440,160 L0,160 Z" />
          </svg>
        </div>

        <div className="sunset-shoreline-glow" />
        <canvas ref={canvasRef} className="sunset-wave-canvas" />
      </div>
    </>
  );
};

export default SunsetScrollBackground;
