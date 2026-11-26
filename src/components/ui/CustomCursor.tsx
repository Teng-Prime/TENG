'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';

type CursorMode = 'default' | 'button' | 'project' | 'explore' | 'text';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR =
  '[data-cursor], a, button, [role="button"], input, textarea, select, label[for]';

function resolveCursorMode(el: Element | null): CursorMode {
  if (!el) return 'default';
  const match = el.closest(INTERACTIVE_SELECTOR);
  if (!match) return 'default';

  const explicit = match.getAttribute('data-cursor');
  if (explicit === 'project') return 'project';
  if (explicit === 'explore') return 'explore';
  if (explicit === 'button') return 'button';

  const tag = match.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return 'text';
  }

  return 'button';
}

export default function CustomCursor(): JSX.Element | null {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const rippleIdRef = useRef(0);
  const rippleTimersRef = useRef<number[]>([]);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);

  const springConfig = { stiffness: 150, damping: 20, mass: 0.4 };
  const ringX = useSpring(dotX, springConfig);
  const ringY = useSpring(dotY, springConfig);

  const ringScale = useSpring(1, { stiffness: 260, damping: 24 });
  const ringOpacity = useSpring(1, { stiffness: 240, damping: 22 });
  const dotScale = useSpring(1, { stiffness: 320, damping: 24 });

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    updateEnabled();
    pointerQuery.addEventListener('change', updateEnabled);
    motionQuery.addEventListener('change', updateEnabled);

    return () => {
      pointerQuery.removeEventListener('change', updateEnabled);
      motionQuery.removeEventListener('change', updateEnabled);
    };
  }, []);

  // Update spring targets whenever cursor mode changes
  useEffect(() => {
    if (mode === 'project' || mode === 'explore') {
      ringScale.set(2.1);
      ringOpacity.set(1);
      dotScale.set(0);
    } else if (mode === 'button') {
      ringScale.set(1.5);
      ringOpacity.set(0.95);
      dotScale.set(0.55);
    } else if (mode === 'text') {
      ringScale.set(0.75);
      ringOpacity.set(0);
      dotScale.set(1);
    } else {
      ringScale.set(1);
      ringOpacity.set(1);
      dotScale.set(1);
    }
  }, [mode, ringScale, ringOpacity, dotScale]);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      setMode('default');
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      setVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      setMode(resolveCursorMode(target));
    };

    const handleMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      setMode(resolveCursorMode(related));
    };

    const handleMouseDown = (e: MouseEvent) => {
      const id = ++rippleIdRef.current;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);

      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 450);
      rippleTimersRef.current.push(timer);
    };

    const handleMouseLeaveWindow = () => {
      setVisible(false);
      setMode('default');
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseout', handleMouseOut, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeaveWindow);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('mousedown', handleMouseDown);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeaveWindow);
      rippleTimersRef.current.forEach((id) => window.clearTimeout(id));
      rippleTimersRef.current = [];
    };
  }, [enabled, dotX, dotY]);

  if (!enabled) {
    return null;
  }

  const badgeLabel =
    mode === 'project' ? 'VIEW' : mode === 'explore' ? 'EXPLORE' : null;
  const isPillMode = badgeLabel !== null;

  return (
    <>
      {/* Click energy ripple bursts */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            aria-hidden="true"
            className="fixed top-0 left-0 z-[9996] pointer-events-none rounded-full border border-[#00D9FF]/80"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: 34,
              height: 34,
              translateX: '-50%',
              translateY: '-50%',
              boxShadow: '0 0 18px rgba(0, 217, 255, 0.45)',
            }}
            initial={{ scale: 0.35, opacity: 0.85 }}
            animate={{ scale: 2.15, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      {/* Core pointer dot / vertical text beam */}
      <motion.div
        className="fixed top-0 left-0 z-[9999] pointer-events-none"
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible ? 1 : 0,
        }}
        aria-hidden="true"
      >
        <motion.div
          className={
            mode === 'text'
              ? 'rounded-full bg-[#00D9FF] shadow-[0_0_12px_rgba(0,217,255,0.9)] transition-all duration-150'
              : mode === 'button'
              ? 'rounded-full bg-[#F5F7FF] shadow-[0_0_10px_rgba(0,217,255,0.85)] transition-all duration-150'
              : 'rounded-full bg-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.75)] transition-all duration-150'
          }
          style={{
            width: mode === 'text' ? 2 : 8,
            height: mode === 'text' ? 24 : 8,
            scale: dotScale,
          }}
        />
      </motion.div>

      {/* Outer trailing ring + VIEW / EXPLORE pill */}
      <motion.div
        className="fixed top-0 left-0 z-[9998] pointer-events-none"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible ? 1 : 0,
        }}
        aria-hidden="true"
      >
        <motion.div
          className={
            isPillMode
              ? 'flex items-center justify-center rounded-full border border-[#00D9FF]/80 bg-[#05070B]/85 backdrop-blur-md shadow-[0_0_24px_rgba(0,217,255,0.35)] transition-colors duration-200'
              : mode === 'button'
              ? 'flex items-center justify-center rounded-full border border-[#00D9FF]/80 bg-[#1677FF]/15 shadow-[0_0_20px_rgba(22,119,255,0.4)] transition-colors duration-200'
              : 'flex items-center justify-center rounded-full border border-[#1677FF]/75 bg-transparent transition-colors duration-200'
          }
          style={{
            width: 38,
            height: 38,
            scale: ringScale,
            opacity: ringOpacity,
          }}
        />
      </motion.div>

      {/* Crisp native-scale pill label centered inside expanded ring */}
      <AnimatePresence>
        {badgeLabel && visible && (
          <motion.div
            key={badgeLabel}
            aria-hidden="true"
            className="fixed top-0 left-0 z-[9999] pointer-events-none flex items-center justify-center"
            style={{
              x: ringX,
              y: ringY,
              translateX: '-50%',
              translateY: '-50%',
            }}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <span
              className="text-[10px] font-mono font-bold tracking-[0.18em] text-[#00D9FF] select-none"
              style={{ textShadow: '0 0 10px rgba(0, 217, 255, 0.75)' }}
            >
              {badgeLabel}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
          * {
            cursor: none !important;
          }
        }
      `}</style>
    </>
  );
}
