'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __tengLenis?: Lenis | null;
  }
}

const SmoothScrollContext = createContext<Lenis | null>(null);

export function useLenis(): Lenis | null {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProps {
  children: React.ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps): JSX.Element {
  const pathname = usePathname() || '/';
  const lenisRef = useRef<Lenis | null>(null);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  useEffect(() => {
    let cancelled = false;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      window.__tengLenis = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    lenisRef.current = lenis;
    window.__tengLenis = lenis;
    setLenisInstance(lenis);

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger after window resize, full load, and webfont ready
    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!cancelled) ScrollTrigger.refresh();
      }, 180);
    };

    const handleLoadRefresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('load', handleLoadRefresh);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    // Scroll cleanly to URL hash if present on load or hashchange
    const scrollToHash = (hash: string, immediate = false) => {
      if (!hash || hash.length <= 1) return;
      const targetId = hash.replace(/^#/, '');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      lenis.scrollTo(targetEl, {
        offset: 0,
        duration: immediate ? 0 : 1.05,
        immediate,
      });
    };

    let hashTimer: number | null = null;
    if (window.location.hash) {
      hashTimer = window.setTimeout(() => {
        scrollToHash(window.location.hash, false);
      }, 120);
    }

    const handleHashChange = () => {
      scrollToHash(window.location.hash, false);
    };

    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest('a[href^="#"], a[href^="/#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      const hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      const hash = href.slice(hashIndex);
      const id = hash.slice(1);
      if (!id) return;

      const el = document.getElementById(id);
      if (!el) return;

      e.preventDefault();
      scrollToHash(hash, false);
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelled = true;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      if (hashTimer !== null) window.clearTimeout(hashTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleLoadRefresh);
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      window.__tengLenis = null;
      setLenisInstance(null);
    };
  }, []);

  // Re-sync Lenis hash scrolling & ScrollTrigger on client route transitions
  useEffect(() => {
    const lenis = lenisRef.current;
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (lenis && window.location.hash) {
        const id = window.location.hash.replace(/^#/, '');
        const el = document.getElementById(id);
        if (el) {
          lenis.scrollTo(el, { offset: 0, duration: 1.0 });
        }
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <SmoothScrollContext.Provider value={lenisInstance}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
