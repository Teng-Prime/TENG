'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

gsap.registerPlugin(ScrollTrigger);

interface SectionAtmosphere {
  id: string;
  primary: string;
  secondary: string;
  intensity: string;
}

const SECTION_ATMOSPHERES: SectionAtmosphere[] = [
  {
    id: 'home',
    primary: 'rgba(22, 119, 255, 0.16)',
    secondary: 'rgba(0, 217, 255, 0.10)',
    intensity: '1',
  },
  {
    id: 'about',
    primary: 'rgba(0, 217, 255, 0.14)',
    secondary: 'rgba(22, 119, 255, 0.12)',
    intensity: '0.95',
  },
  {
    id: 'skills',
    primary: 'rgba(0, 217, 255, 0.16)',
    secondary: 'rgba(133, 92, 255, 0.12)',
    intensity: '1',
  },
  {
    id: 'projects',
    primary: 'rgba(22, 119, 255, 0.15)',
    secondary: 'rgba(133, 92, 255, 0.13)',
    intensity: '0.92',
  },
  {
    id: 'journey',
    primary: 'rgba(133, 92, 255, 0.15)',
    secondary: 'rgba(22, 119, 255, 0.11)',
    intensity: '0.9',
  },
  {
    id: 'services',
    primary: 'rgba(22, 119, 255, 0.14)',
    secondary: 'rgba(0, 217, 255, 0.12)',
    intensity: '0.95',
  },
  {
    id: 'universe',
    primary: 'rgba(133, 92, 255, 0.18)',
    secondary: 'rgba(0, 217, 255, 0.15)',
    intensity: '1.05',
  },
  {
    id: 'contact',
    primary: 'rgba(0, 217, 255, 0.16)',
    secondary: 'rgba(22, 119, 255, 0.14)',
    intensity: '1',
  },
];

export default function AmbientUniverseBackdrop(): JSX.Element {
  const pathname = usePathname() || '/';
  const rootRef = useRef<HTMLDivElement>(null);
  const { tier, isDesktop, reducedMotion } = usePerformanceTier();
  const [finePointer, setFinePointer] = useState(false);

  // Detect fine pointer capability for desktop mouse beam
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Progressive section atmosphere tinting + GPU scroll drift via GSAP ScrollTrigger (zero React setState)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const applyAtmosphere = (atmo: SectionAtmosphere) => {
      root.style.setProperty('--atmo-primary', atmo.primary);
      root.style.setProperty('--atmo-secondary', atmo.secondary);
      root.style.setProperty('--atmo-intensity', atmo.intensity);
    };

    applyAtmosphere(SECTION_ATMOSPHERES[0]);

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      SECTION_ATMOSPHERES.forEach((atmo) => {
        const el = document.getElementById(atmo.id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => applyAtmosphere(atmo),
          onEnterBack: () => applyAtmosphere(atmo),
        });
      });
    }, root);

    let scrollRaf = 0;
    const updateScrollShift = () => {
      scrollRaf = 0;
      const maxScroll =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      root.style.setProperty('--scroll-shift', `${(ratio * -80).toFixed(2)}px`);
      root.style.setProperty('--scroll-rotate', `${(ratio * 28).toFixed(2)}deg`);
    };

    const onScroll = () => {
      if (scrollRaf === 0) {
        scrollRaf = requestAnimationFrame(updateScrollShift);
      }
    };

    updateScrollShift();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf !== 0) cancelAnimationFrame(scrollRaf);
    };
  }, [reducedMotion, pathname]);

  // Interactive mouse-following subtle blue light beam (RAF-interpolated, zero React re-renders)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !finePointer || !isDesktop || reducedMotion || tier === 'low') {
      return;
    }

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.36;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;
    let active = false;

    const commit = (x: number, y: number) => {
      root.style.setProperty('--beam-x', `${x.toFixed(1)}px`);
      root.style.setProperty('--beam-y', `${y.toFixed(1)}px`);
    };

    commit(currentX, currentY);

    const step = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.085;
      currentY += dy * 0.085;
      commit(currentX, currentY);

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafId = requestAnimationFrame(step);
      } else {
        currentX = targetX;
        currentY = targetY;
        commit(currentX, currentY);
        active = false;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(step);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [finePointer, isDesktop, reducedMotion, tier]);

  const showInteractiveBeam =
    finePointer && isDesktop && !reducedMotion && tier !== 'low';

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={
        {
          '--beam-x': '50vw',
          '--beam-y': '35vh',
          '--atmo-primary': 'rgba(22, 119, 255, 0.16)',
          '--atmo-secondary': 'rgba(0, 217, 255, 0.10)',
          '--atmo-intensity': '1',
          '--scroll-shift': '0px',
          '--scroll-rotate': '0deg',
        } as React.CSSProperties
      }
    >
      {/* Subtle architectural perspective grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(245,247,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,247,255,0.4) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          transform: 'translate3d(0, calc(var(--scroll-shift) * 0.35), 0)',
        }}
      />

      {/* Progressive atmospheric primary nebula */}
      <div
        className="absolute -top-[22vh] -left-[14vw] w-[65vw] h-[65vw] max-w-[820px] max-h-[820px] rounded-full blur-3xl transition-[background,opacity] duration-1000 ease-out"
        style={{
          background: 'radial-gradient(circle, var(--atmo-primary) 0%, transparent 70%)',
          opacity: 'var(--atmo-intensity)',
          transform: 'translate3d(0, var(--scroll-shift), 0)',
          willChange: 'transform',
        }}
      />

      {/* Progressive atmospheric secondary nebula */}
      <div
        className="absolute -bottom-[24vh] -right-[14vw] w-[58vw] h-[58vw] max-w-[740px] max-h-[740px] rounded-full blur-3xl transition-[background,opacity] duration-1000 ease-out"
        style={{
          background: 'radial-gradient(circle, var(--atmo-secondary) 0%, transparent 70%)',
          opacity: 'var(--atmo-intensity)',
          transform: 'translate3d(0, calc(var(--scroll-shift) * -0.6), 0)',
          willChange: 'transform',
        }}
      />

      {/* Holographic radial rings (GPU transform only) */}
      {tier !== 'low' && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[110vmin] h-[110vmin] opacity-[0.14]"
          style={{
            transform:
              'translate3d(-50%, -50%, 0) rotate(var(--scroll-rotate))',
            willChange: 'transform',
          }}
        >
          <div
            className={`w-full h-full rounded-full border border-[#1677FF]/20 ${
              reducedMotion ? '' : 'animate-[spin_90s_linear_infinite]'
            }`}
          />
          <div
            className={`absolute inset-[14%] rounded-full border border-dashed border-[#00D9FF]/20 ${
              reducedMotion ? '' : 'animate-[spin_64s_linear_infinite_reverse]'
            }`}
          />
          <div className="absolute inset-[29%] rounded-full border border-[#855CFF]/15" />
        </div>
      )}

      {/* Mouse-following electric blue beam (desktop fine-pointer only) */}
      {showInteractiveBeam && (
        <div
          className="absolute top-0 left-0 w-[640px] h-[640px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(circle, rgba(22, 119, 255, 0.14) 0%, rgba(0, 217, 255, 0.06) 35%, transparent 70%)',
            transform:
              'translate3d(calc(var(--beam-x) - 320px), calc(var(--beam-y) - 320px), 0)',
            willChange: 'transform',
          }}
        />
      )}
    </div>
  );
}
