'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { Menu, X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { useSound } from '@/components/ui/SoundProvider';
import MagneticElement from '@/components/animations/MagneticElement';

const NAV_ITEMS = [
  { label: 'HOME', href: '#home' },
  { label: 'ABOUT', href: '#about' },
  { label: 'SKILLS', href: '#skills' },
  { label: 'PROJECTS', href: '#projects' },
  { label: 'JOURNEY', href: '#journey' },
  { label: 'CONTACT', href: '#contact' },
];

const SECTION_IDS = NAV_ITEMS.map((item) => item.href.replace('#', ''));

function useActiveSection(sectionIds: string[], pathname: string) {
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    if (pathname.startsWith('/projects')) {
      setActiveSection('projects');
      return;
    }

    const observers: IntersectionObserver[] = [];

    const observeAll = () => {
      observers.forEach((o) => o.disconnect());
      observers.length = 0;

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setActiveSection(id);
              }
            });
          },
          { threshold: 0.22, rootMargin: '-12% 0px -54% 0px' }
        );
        observer.observe(el);
        observers.push(observer);
      });
    };

    observeAll();
    const rescanTimer = window.setTimeout(observeAll, 600);

    return () => {
      window.clearTimeout(rescanTimer);
      observers.forEach((o) => o.disconnect());
    };
  }, [sectionIds, pathname]);

  return activeSection;
}

function useScrollDirection() {
  const [scrollDir, setScrollDir] = useState<'up' | 'down'>('up');
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 48);
      if (Math.abs(currentY - lastScrollY.current) < 6) return;
      setScrollDir(currentY > lastScrollY.current ? 'down' : 'up');
      lastScrollY.current = currentY;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return { scrollDir, scrolled };
}

function SoundToggleButton({
  enabled,
  onToggle,
  reducedMotion,
  compact = false,
}: {
  enabled: boolean;
  onToggle: () => void;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Sound On — mute ambient audio' : 'Sound Off — enable ambient audio'}
      data-cursor="button"
      className={`group relative inline-flex items-center gap-2 rounded-full border transition-all duration-300 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]/60 ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-[11px]'
      } ${
        enabled
          ? 'border-[#00D9FF]/45 bg-[#00D9FF]/12 text-[#00D9FF] shadow-[0_0_18px_rgba(0,217,255,0.2)]'
          : 'border-white/12 bg-white/[0.04] text-white/65 hover:text-white hover:border-[#1677FF]/45'
      }`}
    >
      {enabled ? (
        <Volume2 size={14} className="shrink-0 text-[#00D9FF]" aria-hidden="true" />
      ) : (
        <VolumeX size={14} className="shrink-0 text-white/55 group-hover:text-white/80" aria-hidden="true" />
      )}

      {/* Mini animated equalizer bars */}
      <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
        {[
          { height: '8px', delay: '0ms' },
          { height: '12px', delay: '160ms' },
          { height: '9px', delay: '310ms' },
        ].map((bar, idx) => (
          <span
            key={idx}
            className={`w-[2px] rounded-full transition-colors duration-300 ${
              enabled ? 'bg-[#00D9FF]' : 'bg-white/25'
            } ${enabled && !reducedMotion ? 'eq-bar' : ''}`}
            style={{
              height: enabled ? bar.height : '4px',
              animationDelay: bar.delay,
            }}
          />
        ))}
      </span>

      <span className="font-semibold tracking-wider uppercase">
        {enabled ? 'Sound On' : 'Sound Off'}
      </span>
    </button>
  );
}

export default function Navigation() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { enabled: soundEnabled, toggle: toggleSound, playWhoosh } = useSound();

  const [mobileOpen, setMobileOpen] = useState(false);
  const entranceRef = useRef<HTMLDivElement>(null);
  const hasAnimatedInRef = useRef(false);
  const { scrollDir, scrolled } = useScrollDirection();
  const activeSection = useActiveSection(SECTION_IDS, pathname);

  // GSAP entrance synced cleanly with LoadingScreen completion (never hides nav permanently)
  useEffect(() => {
    const el = entranceRef.current;
    if (!el || prefersReducedMotion || hasAnimatedInRef.current) return;

    const mainEl = document.querySelector('main[data-intro-done]');
    const introAlreadyDone = mainEl?.getAttribute('data-intro-done') === 'true';
    const hasOverlay = Boolean(document.querySelector('[aria-label="Loading portfolio"]'));

    const playEntrance = () => {
      if (hasAnimatedInRef.current || !entranceRef.current) return;
      hasAnimatedInRef.current = true;
      gsap.fromTo(
        entranceRef.current,
        { y: -64, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out', clearProps: 'transform' }
      );
    };

    if (pathname !== '/' || introAlreadyDone || !hasOverlay) {
      hasAnimatedInRef.current = true;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { y: -48, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            delay: 0.04,
            clearProps: 'transform',
          }
        );
      });
      return () => ctx.revert();
    }

    // Hold subtly until LoadingScreen parts, with guaranteed fallback timer
    gsap.set(el, { y: -64, opacity: 0 });

    const onIntroComplete = () => playEntrance();
    window.addEventListener('teng:intro-complete', onIntroComplete, { once: true });

    let observer: MutationObserver | null = null;
    if (mainEl) {
      observer = new MutationObserver(() => {
        if (mainEl.getAttribute('data-intro-done') === 'true') {
          playEntrance();
          observer?.disconnect();
        }
      });
      observer.observe(mainEl, { attributes: true, attributeFilter: ['data-intro-done'] });
    }

    const fallbackTimer = window.setTimeout(playEntrance, 2900);

    return () => {
      window.removeEventListener('teng:intro-complete', onIntroComplete);
      observer?.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [pathname, prefersReducedMotion]);

  // Close mobile menu on Escape and lock body scroll while open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const scrollTo = useCallback(
    (href: string) => {
      const id = href.replace('#', '');
      const el = document.getElementById(id);
      setMobileOpen(false);
      playWhoosh();

      if (el) {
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
          lenis.scrollTo(el, { offset: 0, duration: 1.1 });
        } else {
          el.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        return;
      }

      // When on a subpage (e.g. /projects/[id]), route back to home section anchor
      router.push('/' + href);
    },
    [router, prefersReducedMotion, playWhoosh]
  );

  const mobileMenuVariants = {
    hidden: { opacity: 0, x: '100%' },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] },
    },
    exit: {
      opacity: 0,
      x: '100%',
      transition: { duration: 0.3, ease: [0.76, 0, 0.24, 1] },
    },
  };

  const linkVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.06, duration: 0.35, ease: 'easeOut' },
    }),
  };

  // Scroll-aware compact pill transformation: compacts gently when scrolled, breathes wider on scroll up
  const containerMaxWidthClass = scrolled
    ? scrollDir === 'down'
      ? 'max-w-5xl'
      : 'max-w-6xl'
    : 'max-w-7xl';

  return (
    <>
      <div ref={entranceRef} className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        <nav
          className="w-full px-3 sm:px-5 pt-3 sm:pt-4 flex justify-center"
          aria-label="Primary Navigation"
        >
          <div
            className={`pointer-events-auto w-full transition-all duration-500 ease-out ${containerMaxWidthClass} ${
              scrolled
                ? 'rounded-full bg-[#05070B]/75 backdrop-blur-xl border border-[#1677FF]/25 shadow-[0_14px_40px_rgba(0,0,0,0.65),0_0_24px_rgba(22,119,255,0.12)] px-4 sm:px-5 py-2.5'
                : 'rounded-2xl bg-[#05070B]/30 backdrop-blur-md border border-white/[0.08] shadow-[0_8px_28px_rgba(0,0,0,0.3)] px-4 sm:px-6 py-3.5'
            }`}
          >
            <div className="flex items-center justify-between gap-2 lg:gap-4">
              {/* Logo */}
              <MagneticElement strength={0.18} dataCursor="button">
                <motion.button
                  type="button"
                  onClick={() => scrollTo('#home')}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  className="text-xl sm:text-2xl font-black tracking-tight text-[#F5F7FF] select-none shrink-0 whitespace-nowrap"
                  aria-label="TENG Home"
                >
                  TENG
                  <span className="text-[#1677FF]">.</span>
                </motion.button>
              </MagneticElement>

              {/* Desktop Nav Links with magnetic hover shift + electric-cyan underline */}
              <div className="hidden md:flex items-center gap-0.5 lg:gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.href.replace('#', '');
                  return (
                    <MagneticElement key={item.label} strength={0.22} dataCursor="button">
                      <button
                        type="button"
                        onClick={() => scrollTo(item.href)}
                        className="relative px-2 lg:px-3.5 py-2 text-[11px] lg:text-xs font-semibold tracking-[0.1em] lg:tracking-widest transition-colors duration-200 group whitespace-nowrap"
                      >
                        <span
                          className={`relative z-10 transition-colors duration-200 ${
                            isActive ? 'text-[#00D9FF]' : 'text-white/60 group-hover:text-white'
                          }`}
                        >
                          {item.label}
                        </span>

                        {isActive && (
                          <motion.span
                            layoutId="nav-active"
                            className="absolute inset-0 rounded-full bg-white/[0.06] border border-white/[0.06]"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}

                        {/* Animated electric-cyan underline */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-2.5 right-2.5 bottom-1 h-[2px] rounded-full origin-center transition-all duration-300 ${
                            isActive
                              ? 'scale-x-100 opacity-100'
                              : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-90'
                          }`}
                          style={{
                            background: 'linear-gradient(90deg, #1677FF, #00D9FF)',
                            boxShadow: '0 0 10px rgba(0, 217, 255, 0.7)',
                          }}
                        />
                      </button>
                    </MagneticElement>
                  );
                })}
              </div>

              {/* Sound Toggle + CTA + Mobile Hamburger */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <SoundToggleButton
                  enabled={soundEnabled}
                  onToggle={toggleSound}
                  reducedMotion={prefersReducedMotion}
                  compact={scrolled}
                />

                <MagneticElement strength={0.2} className="hidden md:block" dataCursor="button">
                  <motion.button
                    type="button"
                    onClick={() => scrollTo('#contact')}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { scale: 1.04, boxShadow: '0 0 22px rgba(22,119,255,0.55)' }
                    }
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    className={`group flex items-center gap-1.5 rounded-full bg-[#1677FF] text-white text-[11px] lg:text-xs font-bold tracking-wider lg:tracking-widest transition-all duration-300 hover:bg-[#1677FF]/90 whitespace-nowrap ${
                      scrolled ? 'px-3.5 lg:px-4 py-2' : 'px-4 lg:px-5 py-2.5'
                    }`}
                    aria-label="Go to Contact section"
                  >
                    <span>Let&apos;s Connect</span>
                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </motion.button>
                </MagneticElement>

                {/* Mobile Hamburger */}
                <motion.button
                  type="button"
                  className="md:hidden relative w-9 h-9 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={mobileOpen}
                >
                  <AnimatePresence mode="wait">
                    {mobileOpen ? (
                      <motion.span
                        key="close"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <X size={17} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="menu"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Menu size={17} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />

            {/* Menu Panel */}
            <motion.div
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 right-0 bottom-0 z-50 w-80 max-w-[85vw] bg-[#080D18] border-l border-white/10 md:hidden flex flex-col"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
            >
              {/* Panel Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <span className="text-xl font-black text-[#F5F7FF]">
                  TENG<span className="text-[#1677FF]">.</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-white/60 hover:text-white transition-colors"
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Links */}
              <nav
                className="flex-1 flex flex-col justify-center px-6 gap-2"
                aria-label="Mobile Navigation"
              >
                {NAV_ITEMS.map((item, i) => {
                  const isActive = activeSection === item.href.replace('#', '');
                  return (
                    <motion.button
                      key={item.label}
                      type="button"
                      custom={i}
                      variants={linkVariants}
                      initial="hidden"
                      animate="visible"
                      onClick={() => scrollTo(item.href)}
                      className={`text-left px-4 py-3.5 rounded-xl text-sm font-bold tracking-widest transition-all duration-200 ${
                        isActive
                          ? 'bg-[#1677FF]/10 text-[#00D9FF] border border-[#1677FF]/20'
                          : 'text-white/50 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {item.label}
                    </motion.button>
                  );
                })}
              </nav>

              {/* Sound toggle + CTA */}
              <div className="p-6 border-t border-white/5 flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-white/45">
                    Audio Engine
                  </span>
                  <SoundToggleButton
                    enabled={soundEnabled}
                    onToggle={toggleSound}
                    reducedMotion={prefersReducedMotion}
                  />
                </div>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.35 } }}
                  onClick={() => scrollTo('#contact')}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-[#1677FF] text-white text-sm font-bold tracking-widest"
                  aria-label="Go to Contact section"
                >
                  Let&apos;s Connect
                  <ArrowUpRight size={16} />
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
