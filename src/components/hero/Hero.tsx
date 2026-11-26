'use client';

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, ChevronRight, Cpu, Layers, Sparkles } from 'lucide-react';
import KineticText from '@/components/animations/KineticText';
import MagneticElement from '@/components/animations/MagneticElement';
import { useSound } from '@/components/ui/SoundProvider';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

gsap.registerPlugin(ScrollTrigger);

export interface HeroProps {
  introDone?: boolean;
}

// Dynamic import of AvatarScene with ssr:false to prevent WebGL evaluation during SSR
const AvatarScene = dynamic(() => import('@/components/avatar/AvatarScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full animate-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(22,119,255,0.3) 0%, transparent 70%)',
          }}
        />
        <div className="absolute inset-8 rounded-full border-2 border-[#1677FF]/30 animate-spin" />
      </div>
    </div>
  ),
});

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Deterministic floating particles scaled cleanly by device performance tier
const FloatingParticles = memo(function FloatingParticles({
  reducedMotion,
  particleScale,
}: {
  reducedMotion: boolean;
  particleScale: number;
}) {
  const count = useMemo(
    () => (reducedMotion ? 8 : Math.max(8, Math.round(30 * particleScale))),
    [reducedMotion, particleScale]
  );

  const particles = useMemo(() => {
    const rand = createSeededRandom(9001);
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${(rand() * 100).toFixed(2)}%`,
      top: `${(rand() * 100).toFixed(2)}%`,
      size: +(rand() * 3 + 1.5).toFixed(2),
      duration: +(rand() * 8 + 6).toFixed(2),
      delay: +(rand() * 5).toFixed(2),
      opacity: +(rand() * 0.4 + 0.15).toFixed(2),
      dx: `${Math.round(rand() * 32 - 16)}px`,
      dy: `${Math.round(rand() * 32 - 16)}px`,
      color: i % 3 === 0 ? '#00D9FF' : '#1677FF',
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              backgroundColor: p.color,
              '--dx': p.dx,
              '--dy': p.dy,
              animation: reducedMotion
                ? 'none'
                : `floatParticle ${p.duration}s ease-in-out ${p.delay}s infinite alternate`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
});

function ScrollIndicator({
  onScroll,
  reducedMotion,
  introReady,
}: {
  onScroll: () => void;
  reducedMotion: boolean;
  introReady: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onScroll}
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={reducedMotion ? { duration: 0 } : { delay: 0.9, duration: 0.7 }}
      data-cursor="button"
      className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-white/45 hover:text-[#00D9FF] transition-colors"
      aria-label="Scroll to About section"
    >
      <span className="text-[10px] tracking-[0.3em] uppercase">Scroll</span>
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
        transition={reducedMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ArrowDown size={14} />
      </motion.div>
    </motion.button>
  );
}

const TECH_TAGS = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Three.js', 'AI / Cloud'];

export default function Hero({ introDone }: HeroProps = {}) {
  const framerReducedMotion = Boolean(useReducedMotion());
  const { tier, isDesktop, reducedMotion: tierReducedMotion, particleScale } = usePerformanceTier();
  const prefersReducedMotion = framerReducedMotion || tierReducedMotion;
  const { playWhoosh } = useSound();

  const heroRef = useRef<HTMLElement>(null);
  const backdropScrollRef = useRef<HTMLDivElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const ringsScrollRef = useRef<HTMLDivElement>(null);
  const avatarScrollRef = useRef<HTMLDivElement>(null);

  const [introReady, setIntroReady] = useState(() => Boolean(introDone));

  // Sync entrance choreography cleanly with LoadingScreen completion (never traps SSR text)
  useEffect(() => {
    if (introDone || prefersReducedMotion) {
      setIntroReady(true);
      return;
    }

    const mainEl = document.querySelector('main[data-intro-done]');
    const isAlreadyDone = mainEl?.getAttribute('data-intro-done') === 'true';
    const hasOverlay = Boolean(document.querySelector('[aria-label="Loading portfolio"]'));

    if (isAlreadyDone || !hasOverlay) {
      setIntroReady(true);
      return;
    }

    const markReady = () => setIntroReady(true);
    window.addEventListener('teng:intro-complete', markReady, { once: true });

    let observer: MutationObserver | null = null;
    if (mainEl) {
      observer = new MutationObserver(() => {
        if (mainEl.getAttribute('data-intro-done') === 'true') {
          markReady();
          observer?.disconnect();
        }
      });
      observer.observe(mainEl, { attributes: true, attributeFilter: ['data-intro-done'] });
    }

    // Guaranteed fallback so content never remains hidden if observer/event lags
    const fallbackTimer = window.setTimeout(markReady, 2850);

    return () => {
      window.removeEventListener('teng:intro-complete', markReady);
      observer?.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [introDone, prefersReducedMotion]);

  // Interactive mouse-following blue light beam & parallax vars via RAF (ZERO React re-renders)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || prefersReducedMotion || !isDesktop || tier === 'low') return;
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let targetBeamX = window.innerWidth * 0.65;
    let targetBeamY = window.innerHeight * 0.45;
    let curBeamX = targetBeamX;
    let curBeamY = targetBeamY;

    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;

    let rafId = 0;
    let running = false;

    const commitStyles = () => {
      heroEl.style.setProperty('--beam-x', `${curBeamX.toFixed(1)}px`);
      heroEl.style.setProperty('--beam-y', `${curBeamY.toFixed(1)}px`);
      heroEl.style.setProperty('--px', curPx.toFixed(4));
      heroEl.style.setProperty('--py', curPy.toFixed(4));
    };

    commitStyles();

    const tick = () => {
      curBeamX += (targetBeamX - curBeamX) * 0.09;
      curBeamY += (targetBeamY - curBeamY) * 0.09;
      curPx += (targetPx - curPx) * 0.08;
      curPy += (targetPy - curPy) * 0.08;

      commitStyles();

      if (
        Math.abs(targetBeamX - curBeamX) > 0.35 ||
        Math.abs(targetBeamY - curBeamY) > 0.35 ||
        Math.abs(targetPx - curPx) > 0.002 ||
        Math.abs(targetPy - curPy) > 0.002
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = heroEl.getBoundingClientRect();
      targetBeamX = e.clientX - rect.left;
      targetBeamY = e.clientY - rect.top;
      targetPx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetPy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, isDesktop, tier]);

  // GSAP ScrollTrigger scroll transition (isolated dedicated wrapper refs — zero conflict with Framer Motion)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.75,
        },
      });

      if (backdropScrollRef.current) {
        tl.to(backdropScrollRef.current, { y: 84, scale: 1.1, ease: 'none' }, 0);
      }
      if (gridScrollRef.current) {
        tl.to(gridScrollRef.current, { y: 48, opacity: 0.012, ease: 'none' }, 0);
      }
      if (ringsScrollRef.current) {
        tl.to(ringsScrollRef.current, { scale: 1.2, y: -32, rotation: 15, ease: 'none' }, 0);
      }
      if (avatarScrollRef.current) {
        tl.to(avatarScrollRef.current, { y: -26, scale: 1.05, ease: 'none' }, 0);
      }
    }, heroEl);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      playWhoosh();

      const lenis = (
        window as Window & {
          __tengLenis?: {
            scrollTo?: (
              target: HTMLElement | string | number,
              opts?: { offset?: number; duration?: number }
            ) => void;
          } | null;
        }
      ).__tengLenis;

      if (lenis && typeof lenis.scrollTo === 'function' && !prefersReducedMotion) {
        lenis.scrollTo(el, { offset: 0, duration: 1.15 });
      } else {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [playWhoosh, prefersReducedMotion]
  );

  const stageAnimate = (delay: number, yOffset = 26) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: yOffset },
    animate: introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset },
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.68, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative z-[1] min-h-screen flex items-center overflow-hidden bg-[#05070B]/40"
      style={
        {
          '--beam-x': '65%',
          '--beam-y': '45%',
          '--px': '0',
          '--py': '0',
        } as React.CSSProperties
      }
    >
      {/* Dedicated GSAP ScrollTrigger wrapper for gradient mesh + mouse parallax */}
      <div
        ref={backdropScrollRef}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -12px), 0) scale(1.06)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 60% at 72% 50%, rgba(22,119,255,0.14) 0%, transparent 60%), radial-gradient(ellipse 50% 80% at 20% 80%, rgba(133,92,255,0.09) 0%, transparent 55%), radial-gradient(ellipse 60% 45% at 50% 10%, rgba(0,217,255,0.08) 0%, transparent 50%)',
            }}
          />
        </div>
      </div>

      {/* Dedicated GSAP ScrollTrigger wrapper for subtle architectural grid */}
      <div
        ref={gridScrollRef}
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -7px), calc(var(--py, 0) * -5px), 0)',
            backgroundImage:
              'linear-gradient(rgba(245,247,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(245,247,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Interactive mouse-following blue light beam across hero canvas (zero React re-renders) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none beam-glow transition-opacity duration-700"
        style={{ opacity: introReady ? 1 : 0 }}
      />

      {/* Floating particles */}
      <FloatingParticles reducedMotion={prefersReducedMotion} particleScale={particleScale} />

      {/* Main Content Layout */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-20 flex flex-col lg:flex-row items-center gap-12 lg:gap-6">
        {/* ===== LEFT SIDE (60%) — Stages 1–6 ===== */}
        <div className="w-full lg:w-[60%] flex flex-col gap-6 lg:pr-8">
          {/* Stage 1: Status badge */}
          <motion.div {...stageAnimate(0.04, 18)}>
            <span className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 text-xs font-semibold tracking-widest text-[#00D9FF] shadow-[0_0_24px_rgba(0,217,255,0.12)]">
              <span
                className={`w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] ${
                  prefersReducedMotion ? '' : 'animate-pulse'
                }`}
              />
              AVAILABLE FOR NEW PROJECTS
            </span>
          </motion.div>

          {/* Stage 2: 3D Metallic-Layered Oversized Headline */}
          <motion.div {...stageAnimate(0.14, 28)} className="flex flex-col gap-1">
            <h1 className="flex flex-col">
              <span
                className="font-black leading-[0.95] text-[#F5F7FF]/92 uppercase tracking-tight"
                style={{
                  fontSize: 'clamp(3rem, 6vw, 5.25rem)',
                  textShadow: '0 4px 22px rgba(22, 119, 255, 0.22)',
                }}
              >
                HI, I&apos;M
              </span>

              <span className="relative inline-block w-fit">
                {/* 3D depth shadow layer */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute left-[4px] top-[5px] font-black leading-[0.92] uppercase tracking-tight text-[#0B1E42]/80"
                  style={{ fontSize: 'clamp(4rem, 9.5vw, 8rem)' }}
                >
                  TENG.
                </span>
                {/* Subtle cyan ambient bloom layer */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 font-black leading-[0.92] uppercase tracking-tight text-[#1677FF]/35 blur-md"
                  style={{ fontSize: 'clamp(4rem, 9.5vw, 8rem)' }}
                >
                  TENG.
                </span>
                {/* Metallic sheen foreground */}
                <span
                  className="relative font-black leading-[0.92] uppercase tracking-tight metallic-text-3d"
                  style={{
                    fontSize: 'clamp(4rem, 9.5vw, 8rem)',
                    filter: 'drop-shadow(0 8px 30px rgba(22,119,255,0.45))',
                  }}
                >
                  TENG.
                </span>
              </span>
            </h1>
          </motion.div>

          {/* Stage 3: Kinetic Secondary Headline */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={introReady ? { opacity: 1 } : { opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.35, delay: 0.22 }}
          >
            <KineticText
              key={introReady ? 'hero-kt-active' : 'hero-kt-pending'}
              text="I BUILD THE FUTURE."
              mode="words"
              as="p"
              delay={0.26}
              triggerOnMount={introReady}
              className="font-bold tracking-tight text-white/75 uppercase leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 4rem)' }}
            />
          </motion.div>

          {/* Stage 4: Supporting Description */}
          <motion.div {...stageAnimate(0.42, 22)} className="flex flex-col gap-2 max-w-xl">
            <p className="text-sm md:text-base font-semibold tracking-[0.18em] uppercase text-[#00D9FF]/90">
              Developer. Creator. Innovator.
            </p>
            <p className="text-sm md:text-base text-white/60 leading-relaxed">
              Transforming ideas into powerful digital experiences through code, creativity, and
              technology.
            </p>
          </motion.div>

          {/* Stage 5: Magnetic CTA Buttons */}
          <motion.div {...stageAnimate(0.54, 22)} className="flex flex-wrap gap-4 pt-2">
            <MagneticElement strength={0.22} dataCursor="button">
              <motion.button
                type="button"
                onClick={() => scrollToSection('projects')}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { scale: 1.03, boxShadow: '0 0 32px rgba(22,119,255,0.6)' }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="group flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold tracking-widest text-white uppercase shadow-[0_0_24px_rgba(22,119,255,0.35)]"
                style={{ background: 'linear-gradient(135deg, #1677FF 0%, #00D9FF 100%)' }}
              >
                <span>EXPLORE MY WORK</span>
                <ChevronRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </motion.button>
            </MagneticElement>

            <MagneticElement strength={0.22} dataCursor="button">
              <motion.button
                type="button"
                onClick={() => scrollToSection('contact')}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: 1.03,
                        borderColor: '#00D9FF',
                        color: '#00D9FF',
                        boxShadow: '0 0 24px rgba(0,217,255,0.25)',
                      }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="group flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold tracking-widest text-white/85 border border-white/20 bg-white/5 backdrop-blur-sm uppercase transition-colors duration-200"
              >
                <span>LET&apos;S CONNECT</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </motion.button>
            </MagneticElement>
          </motion.div>

          {/* Stage 6: Tech Highlights */}
          <motion.div {...stageAnimate(0.68, 18)} className="flex flex-wrap gap-2 pt-2">
            {TECH_TAGS.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-md text-xs font-semibold text-white/55 border border-white/10 bg-white/[0.04] hover:border-[#00D9FF]/35 hover:text-[#00D9FF] transition-colors duration-200"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ===== RIGHT SIDE (40%): Stage 7 — 3D Avatar Chamber + Floating HUD Badges ===== */}
        <div className="relative w-full lg:w-[40%] h-[420px] lg:h-[580px] flex items-center justify-center">
          {/* Dedicated GSAP ScrollTrigger wrapper for orbital rings */}
          <div
            ref={ringsScrollRef}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            aria-hidden="true"
          >
            {[
              { size: 190, duration: 12, reverse: false, border: 'rgba(22,119,255,0.24)' },
              { size: 280, duration: 18, reverse: true, border: 'rgba(0,217,255,0.16)' },
              { size: 370, duration: 24, reverse: false, border: 'rgba(133,92,255,0.14)' },
            ].map((ring, idx) => (
              <div
                key={idx}
                className="absolute rounded-full border border-dashed"
                style={{
                  width: `${ring.size}px`,
                  height: `${ring.size}px`,
                  borderColor: ring.border,
                  animation: prefersReducedMotion
                    ? 'none'
                    : `heroHaloSpin ${ring.duration}s linear infinite ${ring.reverse ? 'reverse' : ''}`,
                }}
              />
            ))}

            {/* Animated radial aura behind avatar */}
            <div
              className="absolute w-72 h-72 rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(22,119,255,0.26) 0%, rgba(0,217,255,0.11) 45%, transparent 72%)',
                animation: prefersReducedMotion ? 'none' : 'heroAuraPulse 5s ease-in-out infinite',
              }}
            />
          </div>

          {/* Dedicated GSAP ScrollTrigger wrapper around Framer Motion 3D Avatar entrance */}
          <div ref={avatarScrollRef} className="relative w-full h-full" data-cursor="explore">
            <motion.div
              className="relative w-full h-full"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={introReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.95, delay: 0.42, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <AvatarScene variant="hero" scrollReactive />
            </motion.div>
          </div>

          {/* Floating Metallic HUD / 3D Badge Elements with Pointer Parallax Depth */}
          <div
            aria-hidden="true"
            className="hidden sm:flex pointer-events-none select-none absolute top-6 left-0 lg:-left-2 z-20 will-change-transform"
            style={{
              transform:
                'translate3d(calc(var(--px, 0) * 14px), calc(var(--py, 0) * 10px), 0)',
            }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.7, delay: 0.72 }}
            >
              <div className="holographic-border glass-dark rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
                <span className="w-6 h-6 rounded-lg bg-[#1677FF]/15 border border-[#1677FF]/35 flex items-center justify-center text-[#00D9FF]">
                  <Cpu size={13} />
                </span>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono tracking-[0.2em] text-[#00D9FF]/80 uppercase">
                    SYS // 01
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider text-[#F5F7FF]">
                    AI &amp; CLOUD ARCH
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex pointer-events-none select-none absolute top-14 right-0 lg:right-1 z-20 will-change-transform"
            style={{
              transform:
                'translate3d(calc(var(--px, 0) * -16px), calc(var(--py, 0) * 12px), 0)',
            }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.7, delay: 0.82 }}
            >
              <div className="holographic-border glass-dark rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
                <span className="w-6 h-6 rounded-lg bg-[#00D9FF]/15 border border-[#00D9FF]/35 flex items-center justify-center text-[#00D9FF]">
                  <Layers size={13} />
                </span>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono tracking-[0.2em] text-[#855CFF] uppercase">
                    CORE // 3D
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider text-[#F5F7FF]">
                    WEBGL TITANIUM
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex pointer-events-none select-none absolute bottom-10 right-2 lg:right-4 z-20 will-change-transform"
            style={{
              transform:
                'translate3d(calc(var(--px, 0) * 18px), calc(var(--py, 0) * -12px), 0)',
            }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.7, delay: 0.92 }}
            >
              <div className="holographic-border glass-dark rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
                <span className="w-6 h-6 rounded-lg bg-[#855CFF]/15 border border-[#855CFF]/35 flex items-center justify-center text-[#00D9FF]">
                  <Sparkles size={13} />
                </span>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono tracking-[0.2em] text-emerald-400 uppercase">
                    LIVE // ENGINE
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider text-[#F5F7FF]">
                    DIGITAL UNIVERSE
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <ScrollIndicator
        onScroll={() => scrollToSection('about')}
        reducedMotion={prefersReducedMotion}
        introReady={introReady}
      />

      {/* Bottom fade into next section */}
      <div
        className="absolute bottom-0 inset-x-0 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, transparent, #05070B)',
        }}
        aria-hidden="true"
      />

      <style>{`
        @keyframes floatParticle {
          from {
            transform: translate3d(0, 0, 0) scale(1);
          }
          to {
            transform: translate3d(var(--dx, 12px), var(--dy, -12px), 0) scale(1.3);
          }
        }
        @keyframes heroHaloSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes heroAuraPulse {
          0%, 100% { opacity: 0.65; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }
      `}</style>
    </section>
  );
}
