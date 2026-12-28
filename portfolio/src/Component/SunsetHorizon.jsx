import { useEffect, useRef, useState } from 'react';
import ParticleText from './ParticleText';
import './SunsetHorizon.css';

const SUNSET_PHASES = [
  {
    id: 'golden-hour',
    label: '01 Golden Hour',
    phrase: 'DREAM & DESIGN',
    caption: 'Every product begins with clarity, warmth, and an obsession for thoughtful user experience.',
    palette: [
      { r: 255, g: 248, b: 204 },
      { r: 255, g: 214, b: 102 },
      { r: 255, g: 159, b: 28 },
      { r: 251, g: 111, b: 54 },
      { r: 255, g: 183, b: 3 },
    ],
  },
  {
    id: 'crimson-sunset',
    label: '02 Crimson Sunset',
    phrase: 'BUILD WITH CODE',
    caption: 'Engineering resilient full-stack systems with React, Node.js, C++, and modern web standards.',
    palette: [
      { r: 255, g: 230, b: 153 },
      { r: 255, g: 138, b: 61 },
      { r: 255, g: 77, b: 109 },
      { r: 220, g: 20, b: 60 },
      { r: 255, g: 0, b: 110 },
    ],
  },
  {
    id: 'twilight-dusk',
    label: '03 Twilight Dusk',
    phrase: 'SHIP THE FUTURE',
    caption: 'Delivering fast, accessible, scalable applications built to make an impact.',
    palette: [
      { r: 255, g: 224, b: 181 },
      { r: 255, g: 110, b: 140 },
      { r: 217, g: 70, b: 239 },
      { r: 157, g: 78, b: 221 },
      { r: 99, g: 102, b: 241 },
    ],
  },
];

const SunsetHorizon = () => {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const sunStageRef = useRef(null);
  const reflectionRef = useRef(null);
  const [activePhase, setActivePhase] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotion = (e) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotion);

    const updateProgress = () => {
      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 88;
      const travel = Math.max(1, rect.height - stickyRect.height - stickyTop);
      const raw = (stickyTop - rect.top) / travel;
      const progress = Math.min(1, Math.max(0, raw));

      let nextPhase = 0;
      if (progress >= 0.66) nextPhase = 2;
      else if (progress >= 0.32) nextPhase = 1;
      setActivePhase((prev) => (prev === nextPhase ? prev : nextPhase));

      if (!motionQuery.matches) {
        if (sunStageRef.current) {
          const sunY = -12 + progress * 150;
          const sunX = -18 + progress * 36;
          const sunScale = 1 + Math.sin(progress * Math.PI) * 0.16;
          sunStageRef.current.style.transform = `translate3d(${sunX}px, ${sunY}px, 0) scale(${sunScale})`;
        }
        if (reflectionRef.current) {
          const scaleX = 0.65 + progress * 0.75;
          const opacity = Math.max(0.18, 0.85 - progress * 0.55);
          reflectionRef.current.style.transform = `translateX(-50%) scaleX(${scaleX})`;
          reflectionRef.current.style.opacity = String(opacity);
        }
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      motionQuery.removeEventListener('change', handleMotion);
    };
  }, []);

  const handlePhaseSelect = (index) => {
    setActivePhase(index);
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky || reducedMotion) return;

    const rect = section.getBoundingClientRect();
    const stickyRect = sticky.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 88;
    const travel = Math.max(1, rect.height - stickyRect.height - stickyTop);
    const targetProgress = index === 0 ? 0.05 : index === 1 ? 0.5 : 0.92;
    const targetTop = window.scrollY + rect.top - stickyTop + travel * targetProgress;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  };

  const phase = SUNSET_PHASES[activePhase];

  return (
    <section
      ref={sectionRef}
      id="sunset-journey"
      className="sunset-horizon-section"
      aria-label="Interactive Sunset Scroll Journey"
    >
      <div ref={stickyRef} className="sunset-horizon-sticky">
        <div className={`sunset-horizon-frame phase-${phase.id}`}>
          <div className="horizon-sky" aria-hidden="true" />
          <div className="horizon-stars" aria-hidden="true" />

          <div ref={sunStageRef} className="horizon-sun" aria-hidden="true">
            <div className="horizon-sun-glow" />
          </div>

          <div className="horizon-mountains" aria-hidden="true">
            <svg className="mtn-back" viewBox="0 0 1200 220" preserveAspectRatio="none">
              <path d="M0,170 L180,85 L340,145 L530,55 L740,140 L920,70 L1100,130 L1200,90 L1200,220 L0,220 Z" />
            </svg>
            <svg className="mtn-front" viewBox="0 0 1200 180" preserveAspectRatio="none">
              <path d="M0,140 C160,90 290,155 460,112 C630,68 790,148 980,98 C1080,72 1150,108 1200,122 L1200,180 L0,180 Z" />
            </svg>
            <div className="horizon-water">
              <div ref={reflectionRef} className="horizon-sun-reflection" />
            </div>
          </div>

          <div className="horizon-foreground">
            <span className="horizon-kicker">Scroll Sunset Journey</span>

            <ParticleText
              text={phase.phrase}
              palette={phase.palette}
              className="horizon-particle-text"
              ariaLabel={`${phase.phrase} — ${phase.caption}`}
            />

            <p className="horizon-caption">{phase.caption}</p>

            <div className="horizon-phase-bar" role="tablist" aria-label="Sunset stages">
              {SUNSET_PHASES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activePhase === idx}
                  className={`horizon-phase-btn ${activePhase === idx ? 'is-active' : ''}`}
                  onClick={() => handlePhaseSelect(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <span className="horizon-hint">Move cursor across text to scatter particles</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SunsetHorizon;
