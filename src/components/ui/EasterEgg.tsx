'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SECRET_SEQUENCE = ['t', 'e', 'n', 'g'];
const HIDDEN_MESSAGE = 'You found the secret. TENG sees all.';
const TYPEWRITER_SPEED = 60; // ms per character

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  radius: number;
  color: string;
  life: number;
}

const BURST_COLORS = [
  '#1677FF',
  '#00D9FF',
  '#855CFF',
  '#ffffff',
  '#00D9FF',
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  ) {
    return true;
  }
  if (target instanceof HTMLElement && target.isContentEditable) {
    return true;
  }
  return false;
}

export default function EasterEgg() {
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [typewriterText, setTypewriterText] = useState('');
  const bufferRef = useRef<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track prefers-reduced-motion
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(motionQuery.matches);
    update();
    motionQuery.addEventListener('change', update);
    return () => motionQuery.removeEventListener('change', update);
  }, []);

  // Keyboard sequence listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (active) {
        if (e.key === 'Escape') setActive(false);
        return;
      }

      if (isEditableTarget(e.target)) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key.length !== 1) {
        return;
      }

      bufferRef.current.push(key);
      if (bufferRef.current.length > SECRET_SEQUENCE.length) {
        bufferRef.current.shift();
      }

      if (
        bufferRef.current.length === SECRET_SEQUENCE.length &&
        bufferRef.current.every((k, i) => k === SECRET_SEQUENCE[i])
      ) {
        bufferRef.current = [];
        setActive(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  // Typewriter effect
  useEffect(() => {
    if (!active) {
      setTypewriterText('');
      return;
    }

    if (reducedMotion) {
      setTypewriterText(HIDDEN_MESSAGE);
      return;
    }

    let i = 0;
    setTypewriterText('');

    const type = () => {
      if (i <= HIDDEN_MESSAGE.length) {
        setTypewriterText(HIDDEN_MESSAGE.slice(0, i));
        i++;
        typewriterRef.current = setTimeout(type, TYPEWRITER_SPEED);
      }
    };

    // Delay start
    typewriterRef.current = setTimeout(type, 1800);

    return () => {
      if (typewriterRef.current) clearTimeout(typewriterRef.current);
    };
  }, [active, reducedMotion]);

  // Canvas particle explosion
  useEffect(() => {
    if (!active || reducedMotion) {
      cancelAnimationFrame(rafRef.current);
      particlesRef.current = [];
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Burst from center
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    particlesRef.current = Array.from({ length: 160 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        radius: 1 + Math.random() * 3,
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
        life: 1,
      };
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;
      let alive = false;

      for (const p of particles) {
        if (p.alpha <= 0) continue;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // gravity
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.alpha -= 0.012;
        p.life -= 0.012;

        if (p.alpha < 0) p.alpha = 0;

        // Glow
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 5);
        grd.addColorStop(0, p.color + Math.floor(p.alpha * 200).toString(16).padStart(2, '0'));
        grd.addColorStop(1, p.color + '00');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (alive) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafRef.current);
  }, [active, reducedMotion]);

  const dismiss = useCallback(() => setActive(false), []);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="easter-egg"
          role="dialog"
          aria-modal="true"
          aria-label="TENG Digital Universe Easter Egg"
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.4 }}
          onClick={dismiss}
        >
          {/* Canvas for particle explosion */}
          {!reducedMotion && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden
            />
          )}

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-8 select-none">
            {/* TENG. text */}
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { scale: 0.4, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <span
                className="text-[12vw] font-black tracking-tighter leading-none"
                style={{
                  background: 'linear-gradient(135deg, #1677FF 0%, #00D9FF 50%, #855CFF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textShadow: 'none',
                  filter: 'drop-shadow(0 0 40px rgba(0,217,255,0.4))',
                }}
              >
                TENG.
              </span>
            </motion.div>

            {/* Welcome message */}
            <motion.p
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, letterSpacing: '0.3em' }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { duration: 1, delay: 0.6 }
              }
              className="text-brand-cyan text-sm md:text-base font-mono uppercase tracking-widest text-center px-4"
            >
              WELCOME TO THE DIGITAL UNIVERSE
            </motion.p>

            {/* Animated line */}
            <motion.div
              initial={reducedMotion ? { width: '200px' } : { width: 0 }}
              animate={{ width: '200px' }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.8, delay: 0.8 }
              }
              className="h-px bg-gradient-to-r from-transparent via-brand-blue to-transparent"
            />

            {/* Typewriter */}
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.5, delay: 1.5 }
              }
              className="font-mono text-white/60 text-sm text-center px-4"
            >
              {typewriterText}
              {!reducedMotion && (
                <span className="inline-block w-[2px] h-[1em] bg-brand-cyan align-middle ml-1 animate-pulse" />
              )}
            </motion.div>

            {/* Dismiss hint */}
            <motion.p
              initial={reducedMotion ? { opacity: 0.5 } : { opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { duration: 1, delay: 2 }
              }
              className="absolute bottom-[-120px] text-white text-xs font-mono"
            >
              Press ESC or click anywhere to exit
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
