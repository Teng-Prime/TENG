'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSound } from '@/components/ui/SoundProvider';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __tengRouteNavigated?: boolean;
  }
}

// Tracks whether the user has already mounted the app once in this browser session
// so initial hard load is owned cleanly by LoadingScreen without any transition flash.
let lastTransitionedPath: string | null = null;

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const pathname = usePathname() || '/';
  const reducedMotion = Boolean(useReducedMotion());
  const { playWhoosh } = useSound();
  const contentRef = useRef<HTMLDivElement>(null);

  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const isInitialHardLoad = lastTransitionedPath === null;
    const explicitRouteNav =
      typeof window !== 'undefined' && Boolean(window.__tengRouteNavigated);
    const loadingOverlayActive =
      typeof document !== 'undefined' &&
      Boolean(document.querySelector('[aria-label="Loading portfolio"]'));

    if (typeof window !== 'undefined') {
      window.__tengRouteNavigated = false;
    }

    const shouldPlay =
      !reducedMotion &&
      !loadingOverlayActive &&
      (!isInitialHardLoad || explicitRouteNav) &&
      (lastTransitionedPath !== pathname || explicitRouteNav);

    lastTransitionedPath = pathname;

    if (!shouldPlay) return;

    setIsTransitioning(true);
    playWhoosh();

    const el = contentRef.current;
    let tween: gsap.core.Tween | null = null;

    if (el) {
      // Animate on stable wrapper and clearProps so child GSAP ScrollTrigger pins never break
      tween = gsap.fromTo(
        el,
        { opacity: 0.65, scale: 0.988 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.36,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          onComplete: () => {
            ScrollTrigger.refresh();
          },
        }
      );
    }

    const timer = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 390);

    return () => {
      window.clearTimeout(timer);
      tween?.kill();
    };
  }, [pathname, reducedMotion, playWhoosh]);

  return (
    <>
      <AnimatePresence>
        {isTransitioning && !reducedMotion && (
          <motion.div
            key={`route-sweep-${pathname}`}
            aria-hidden="true"
            className="fixed inset-0 z-[9980] pointer-events-none overflow-hidden"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Dark atmospheric veil */}
            <motion.div
              className="absolute inset-0 bg-[#05070B]"
              initial={{ opacity: 0.72 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: 'easeOut' }}
            />

            {/* Electric-blue horizontal light sweep */}
            <motion.div
              className="absolute inset-y-0 left-0 w-1/2"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(22,119,255,0.22) 45%, rgba(0,217,255,0.45) 50%, rgba(22,119,255,0.18) 55%, transparent 100%)',
              }}
              initial={{ x: '-60%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Crisp laser scan accent line */}
            <motion.div
              className="absolute top-0 left-0 right-0 h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent, #1677FF, #00D9FF, transparent)',
                boxShadow: '0 0 18px 2px rgba(0, 217, 255, 0.8)',
              }}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 0 }}
              transition={{ duration: 0.36, ease: 'easeOut' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={contentRef}>{children}</div>
    </>
  );
}
