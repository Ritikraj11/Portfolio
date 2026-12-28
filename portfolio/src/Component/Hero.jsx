import './Hero.css';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Typewriter } from 'react-simple-typewriter';
import { FaPause, FaPlay } from 'react-icons/fa';
import profileImage from '../assets/professional_pic.jpg';
import WhatIDo from './WhatIDo';
import ParticleText from './ParticleText';

const HERO_PHRASES = [
  { label: 'Ritik Raj', text: 'RITIK RAJ' },
  { label: 'Full Stack Dev', text: 'FULL STACK DEV' },
  { label: 'Design · Code · Ship', text: 'CODE · SHIP' },
];

/* ---------- Motion variants ---------- */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const itemUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const Hero = () => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [particlesPaused, setParticlesPaused] = useState(false);
  const heroRef = useRef(null);
  const imgWrapRef = useRef(null);
  const scrollDisperseRef = useRef(0);

  // Auto-cycle hero particle text when active & motion allowed
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (particlesPaused || motionQuery.matches) return undefined;

    const timer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 6200);

    return () => clearInterval(timer);
  }, [particlesPaused]);

  // Gently disperse hero particle text like sunset embers as user scrolls down
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onScroll = () => {
      if (motionQuery.matches || !heroRef.current) {
        scrollDisperseRef.current = 0;
        return;
      }
      const rect = heroRef.current.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height * 0.68)));
      scrollDisperseRef.current = progress;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: y * -14, ry: x * 14 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleCanvasClick = () => {
    setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
  };

  const currentPhrase = HERO_PHRASES[phraseIdx];

  return (
    <section ref={heroRef} className="hero" onMouseMove={handleMove} onMouseLeave={resetTilt}>
      {/* Floating Sunset Embers */}
      <ul className="bubbles" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="hero-wrapper">
        <div className="hero-content">
          {/* ===== LEFT: Particle Text + Intro ===== */}
          <div className="hero-text">
            <motion.span
              className="hero-eyebrow"
              variants={itemUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              Hi, I&apos;m
            </motion.span>

            <h1 className="sr-only">
              Hi, I&apos;m Ritik Raj — Full Stack Developer &amp; Software Engineer
            </h1>

            <div className="hero-particle-stage">
              <ParticleText
                text={currentPhrase.text}
                paused={particlesPaused}
                scrollDisperseRef={scrollDisperseRef}
                className="hero-particle-canvas"
                ariaLabel={`Interactive particle text reading ${currentPhrase.label}`}
                onClick={handleCanvasClick}
              />

              <div className="hero-particle-controls">
                <div className="phrase-pills" role="group" aria-label="Switch headline">
                  {HERO_PHRASES.map((item, idx) => (
                    <button
                      key={item.text}
                      type="button"
                      className={`phrase-pill ${idx === phraseIdx ? 'active' : ''}`}
                      onClick={() => setPhraseIdx(idx)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="particle-toggle-btn"
                  onClick={() => setParticlesPaused((prev) => !prev)}
                  aria-label={particlesPaused ? 'Play particle animation' : 'Pause particle animation'}
                >
                  {particlesPaused ? <FaPlay /> : <FaPause />}
                  <span>{particlesPaused ? 'Play' : 'Pause'}</span>
                </button>
              </div>
            </div>

            <motion.p
              variants={itemUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              Aspiring Software Engineer passionate about crafting clean code and building meaningful solutions.
            </motion.p>

            <motion.div
              className="typing-text"
              variants={itemUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              <h3>
                <Typewriter
                  words={["Let's build together", 'Design. Code. Ship.']}
                  loop={0}
                  cursor
                  cursorStyle="|"
                  typeSpeed={70}
                  deleteSpeed={40}
                  delaySpeed={1800}
                />
              </h3>
            </motion.div>

            <motion.div
              className="hero-buttons"
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              <motion.a
                href="/projects"
                className="hero-button"
                variants={itemUp}
                whileHover={{
                  scale: 1.05,
                  y: -3,
                  boxShadow: '0 0 35px rgba(255, 138, 61, 0.65)',
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              >
                View Projects
              </motion.a>

              <motion.a
                href="/Hireme"
                className="hero-button hire-button"
                variants={itemUp}
                whileHover={{
                  scale: 1.05,
                  y: -3,
                  backgroundColor: '#ffb703',
                  color: '#0a0612',
                  boxShadow: '0 0 30px rgba(255, 183, 3, 0.7)',
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              >
                Hire Me
              </motion.a>
            </motion.div>
          </div>

          {/* ===== RIGHT: Picture + WhatIDo ===== */}
          <div className="hero-right">
            <motion.div
              className="hero-image-wrap"
              ref={imgWrapRef}
              initial={{ opacity: 0, scale: 0.55, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.95, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <div className="glow-ring" />
              <motion.div
                className="hero-image"
                style={{
                  transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
                transition={{ type: 'spring', stiffness: 60, damping: 22 }}
              >
                <img src={profileImage} alt="Ritik Raj" />
              </motion.div>

              <motion.span
                className="hero-badge"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                🚀 Available for freelance
              </motion.span>
            </motion.div>

            <WhatIDo />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="scroll-indicator"
        aria-hidden="true"
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span></span>
        <span></span>
        <span></span>
      </motion.div>
    </section>
  );
};

export default Hero;
