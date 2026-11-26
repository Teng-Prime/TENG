'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSound } from '@/components/ui/SoundProvider';

interface WaypointItem {
  id: string;
  label: string;
}

const WAYPOINTS: WaypointItem[] = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'journey', label: 'JOURNEY' },
  { id: 'services', label: 'SERVICES' },
  { id: 'universe', label: 'UNIVERSE' },
  { id: 'contact', label: 'CONTACT' },
];

export default function ScrollProgressHUD(): JSX.Element {
  const pathname = usePathname() || '/';
  const barRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);

  const [availableIds, setAvailableIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>('home');
  const [reducedMotion, setReducedMotion] = useState(false);

  const { playHover, playClick } = useSound();

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Top scroll progress bar driven via ref (zero React re-renders on scroll)
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (sparkRef.current) {
        sparkRef.current.style.opacity = progress > 0.01 && progress < 0.995 ? '1' : '0';
        sparkRef.current.style.transform = `translate3d(${(progress * 100).toFixed(3)}vw, 0, 0)`;
      }
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Discover existing section waypoints and observe active section
  useEffect(() => {
    if (pathname !== '/') {
      setAvailableIds([]);
      return;
    }

    const observers: IntersectionObserver[] = [];

    const scanAndObserve = () => {
      observers.forEach((o) => o.disconnect());
      observers.length = 0;

      const present = WAYPOINTS.map((w) => w.id).filter((id) =>
        Boolean(document.getElementById(id))
      );
      setAvailableIds(present);

      present.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setActiveId(id);
              }
            });
          },
          { threshold: 0.2, rootMargin: '-18% 0px -52% 0px' }
        );
        observer.observe(el);
        observers.push(observer);
      });
    };

    scanAndObserve();
    // Re-check briefly after dynamic sections hydrate
    const rescanTimer = window.setTimeout(scanAndObserve, 600);

    const onScrollBottomCheck = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 90 && document.getElementById('contact')) {
        setActiveId('contact');
      } else if (window.scrollY < 120 && document.getElementById('home')) {
        setActiveId('home');
      }
    };

    window.addEventListener('scroll', onScrollBottomCheck, { passive: true });

    return () => {
      window.clearTimeout(rescanTimer);
      window.removeEventListener('scroll', onScrollBottomCheck);
      observers.forEach((o) => o.disconnect());
    };
  }, [pathname]);

  const handleJump = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      playClick();

      const lenis = (
        window as Window & {
          __tengLenis?: {
            scrollTo?: (
              target: HTMLElement | string | number,
              opts?: { offset?: number; duration?: number; immediate?: boolean }
            ) => void;
          } | null;
        }
      ).__tengLenis;

      if (lenis && typeof lenis.scrollTo === 'function' && !reducedMotion) {
        lenis.scrollTo(el, { offset: 0, duration: 1.05 });
      } else {
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [playClick, reducedMotion]
  );

  const visibleWaypoints = WAYPOINTS.filter((w) => availableIds.includes(w.id));

  return (
    <>
      {/* Top slim animated gradient scroll progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none bg-white/[0.04]"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left"
          style={{
            transform: 'scaleX(0)',
            background: 'linear-gradient(90deg, #1677FF 0%, #00D9FF 55%, #855CFF 100%)',
            boxShadow: '0 0 10px rgba(0, 217, 255, 0.55)',
            willChange: 'transform',
          }}
        />
        <div
          ref={sparkRef}
          className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-1.5 rounded-full opacity-0 transition-opacity duration-200"
          style={{
            background: '#00D9FF',
            boxShadow: '0 0 12px 3px rgba(0, 217, 255, 0.85)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Desktop right-edge section waypoint rail */}
      {visibleWaypoints.length >= 2 && (
        <aside
          aria-label="Section Waypoints"
          className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5 pointer-events-auto select-none"
        >
          <div className="flex flex-col items-end gap-2 py-2.5 px-2 rounded-2xl bg-[#05070B]/45 backdrop-blur-md border border-white/[0.06]">
            {visibleWaypoints.map((wp) => {
              const isActive = activeId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => handleJump(wp.id)}
                  onMouseEnter={playHover}
                  aria-label={`Jump to ${wp.label} section`}
                  aria-current={isActive ? 'location' : undefined}
                  data-cursor="button"
                  className="group relative flex items-center gap-2 py-1 px-1 focus:outline-none"
                >
                  <span
                    className={`pointer-events-none text-[9px] font-mono tracking-[0.2em] px-2 py-0.5 rounded-md border transition-all duration-200 ${
                      isActive
                        ? 'opacity-100 translate-x-0 text-[#00D9FF] bg-[#080D18]/90 border-[#00D9FF]/30'
                        : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 text-[#F5F7FF]/75 bg-[#080D18]/90 border-white/10'
                    }`}
                  >
                    {wp.label}
                  </span>

                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-2.5 h-2.5 bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]'
                        : 'w-1.5 h-1.5 bg-white/25 group-hover:bg-[#1677FF] group-hover:scale-125'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </aside>
      )}
    </>
  );
}
