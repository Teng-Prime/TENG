'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  onComplete?: () => void;
}

const LETTERS = ['T', 'E', 'N', 'G', '.'];

// Module-level session flag: plays on hard load, skipped when navigating back via client router
let hasPlayedIntro = false;

interface ParticleSpec {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  duration: number;
  delay: number;
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function useLoadingProgress(duration: number, disabled: boolean) {
  const [progress, setProgress] = useState(disabled ? 100 : 0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (disabled) return;

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const raw = Math.min(elapsed / duration, 1);
      // Eased progress clamped with Math.min
      const eased = Math.min(
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2,
        1
      );
      const next = Math.min(Math.round(eased * 100), 100);
      setProgress(next);

      if (next < 100) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [duration, disabled]);

  return progress;
}

function getPhase(progress: number): 1 | 2 | 3 | 4 | 5 {
  if (progress < 20) return 1;
  if (progress < 50) return 2;
  if (progress < 80) return 3;
  if (progress < 95) return 4;
  return 5;
}

function Particle({ spec, gathered }: { spec: ParticleSpec; gathered: boolean }) {
  return (
    <motion.div
      className="absolute w-1.5 h-1.5 rounded-full bg-[#1677FF] shadow-[0_0_8px_#00D9FF]"
      style={{ left: '50%', top: '50%', marginLeft: -3, marginTop: -3 }}
      initial={{ x: spec.startX, y: spec.startY, opacity: 0, scale: 0 }}
      animate={
        gathered
          ? { x: 0, y: 0, opacity: [0.8, 0.2, 0], scale: [1, 0.5, 0] }
          : { x: spec.targetX, y: spec.targetY, opacity: [0, 0.9, 0.65], scale: [0, 1.4, 0.85] }
      }
      transition={{ duration: spec.duration, delay: spec.delay, ease: 'easeOut' }}
    />
  );
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [alreadyPlayed] = useState(() => hasPlayedIntro);
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(alreadyPlayed);
  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const progress = useLoadingProgress(2350, alreadyPlayed || unmounted);
  const phase = getPhase(progress);

  const particles = useMemo<ParticleSpec[]>(() => {
    const rand = createSeededRandom(1337);
    return Array.from({ length: 24 }).map((_, index) => {
      const angle = (index / 24) * Math.PI * 2;
      const startRadius = 150 + rand() * 140;
      const targetRadius = 35 + rand() * 45;
      return {
        id: index,
        startX: Math.round(Math.cos(angle) * startRadius),
        startY: Math.round(Math.sin(angle) * startRadius),
        targetX: Math.round(Math.cos(angle) * targetRadius),
        targetY: Math.round(Math.sin(angle) * targetRadius),
        duration: 0.9 + rand() * 0.5,
        delay: rand() * 0.25,
      };
    });
  }, []);

  const notifyIntroDone = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('teng:intro-complete'));
    }
    onComplete?.();
  }, [onComplete]);

  const finishIntro = useCallback(
    (immediate = false) => {
      if (completedRef.current) return;
      completedRef.current = true;
      hasPlayedIntro = true;

      if (immediate) {
        setUnmounted(true);
        notifyIntroDone();
        return;
      }

      setExiting(true);
      const doneTimer = window.setTimeout(() => {
        setUnmounted(true);
        notifyIntroDone();
      }, 720);
      timersRef.current.push(doneTimer);
    },
    [notifyIntroDone]
  );

  // If already played in this client session, notify parent cleanly and skip
  useEffect(() => {
    if (alreadyPlayed && !completedRef.current) {
      completedRef.current = true;
      notifyIntroDone();
    }
  }, [alreadyPlayed, notifyIntroDone]);

  // Immediately skip if prefers-reduced-motion: reduce is active
  useEffect(() => {
    if (alreadyPlayed || typeof window === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishIntro(true);
    }
  }, [alreadyPlayed, finishIntro]);

  // Auto-complete once progress hits 100%
  useEffect(() => {
    if (alreadyPlayed || unmounted) return;
    if (progress >= 100 && !completedRef.current) {
      const exitTimer = window.setTimeout(() => {
        finishIntro(false);
      }, 150);
      timersRef.current.push(exitTimer);
    }
  }, [progress, alreadyPlayed, unmounted, finishIntro]);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  if (unmounted) return null;

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="loading-screen"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-transparent pointer-events-auto"
          exit={{ opacity: 1 }}
          transition={{ duration: 0.72 }}
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          {/* Split-screen wipe top curtain */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.56, delay: 0.14, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 top-0 h-[calc(50%+1px)] z-10 pointer-events-none overflow-hidden border-b border-[#1677FF]/30"
            style={{
              background: 'radial-gradient(ellipse at bottom, #0a0f1e 0%, #05070B 75%)',
              willChange: 'transform',
            }}
          >
            {/* Subtle holographic grid inside top curtain */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(0,217,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(22,119,255,0.45) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            {/* Glowing bottom seam edge */}
            <motion.div
              initial={{ opacity: 0.2 }}
              exit={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 bottom-0 h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #1677FF 22%, #00D9FF 50%, #1677FF 78%, transparent 100%)',
                boxShadow: '0 0 18px rgba(0, 217, 255, 0.85), 0 0 36px rgba(22, 119, 255, 0.55)',
              }}
            />
          </motion.div>

          {/* Split-screen wipe bottom curtain */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.56, delay: 0.14, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 bottom-0 h-[calc(50%+1px)] z-10 pointer-events-none overflow-hidden border-t border-[#1677FF]/30"
            style={{
              background: 'radial-gradient(ellipse at top, #0a0f1e 0%, #05070B 75%)',
              willChange: 'transform',
            }}
          >
            {/* Subtle holographic grid inside bottom curtain */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(0,217,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(22,119,255,0.45) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            {/* Glowing top seam edge */}
            <motion.div
              initial={{ opacity: 0.2 }}
              exit={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #1677FF 22%, #00D9FF 50%, #1677FF 78%, transparent 100%)',
                boxShadow: '0 0 18px rgba(0, 217, 255, 0.85), 0 0 36px rgba(22, 119, 255, 0.55)',
              }}
            />
          </motion.div>

          {/* Electric-blue horizontal laser seam sweep as curtain parts */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 pointer-events-none flex items-center justify-center"
            initial={{ opacity: 0 }}
            exit={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.52, times: [0, 0.15, 0.55, 1] }}
          >
            {/* Expanding ambient laser bloom */}
            <motion.div
              className="absolute inset-x-0 h-12"
              initial={{ scaleX: 0, opacity: 0 }}
              exit={{ scaleX: [0, 1, 1], opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background:
                  'radial-gradient(ellipse 65% 50% at 50% 50%, rgba(0,217,255,0.55) 0%, rgba(22,119,255,0.28) 45%, transparent 80%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Crisp full-width horizontal electric-blue razor seam */}
            <motion.div
              className="w-full h-[2px]"
              initial={{ scaleX: 0 }}
              exit={{ scaleX: [0, 1, 1] }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #1677FF 18%, #00D9FF 45%, #F5F7FF 50%, #00D9FF 55%, #1677FF 82%, transparent 100%)',
                boxShadow:
                  '0 0 14px rgba(0,217,255,0.95), 0 0 34px rgba(22,119,255,0.85)',
              }}
            />

            {/* Traveling high-energy laser spark sweeping left-to-right */}
            <motion.div
              className="absolute h-[4px] w-44 rounded-full"
              initial={{ x: '-55vw', opacity: 0 }}
              exit={{ x: ['-55vw', '55vw'], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.34, ease: [0.25, 1, 0.5, 1] }}
              style={{
                background:
                  'linear-gradient(90deg, transparent, #00D9FF 40%, #F5F7FF 75%, transparent)',
                boxShadow: '0 0 24px 4px rgba(0,217,255,0.95)',
              }}
            />
          </motion.div>

          {/* Center kinetic assembly container */}
          <motion.div
            className="relative z-20 flex flex-col items-center justify-center"
            exit={{ opacity: 0, scale: 1.07, filter: 'blur(6px)' }}
            transition={{ duration: 0.2, ease: 'easeIn' }}
          >
            <div className="relative flex items-center justify-center w-64 h-36">
              {/* Phase 2+: Deterministic particles gather toward center */}
              <AnimatePresence>
                {phase >= 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    {particles.map((spec) => (
                      <Particle key={spec.id} spec={spec} gathered={phase >= 3} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Phase 1 & 2: Electric-blue core dot */}
              <motion.div
                className="relative z-10 rounded-full bg-[#1677FF]"
                initial={{ width: 8, height: 8, opacity: 0 }}
                animate={{
                  width: phase === 1 ? 10 : phase === 2 ? 28 : 0,
                  height: phase === 1 ? 10 : phase === 2 ? 28 : 0,
                  opacity: phase < 3 ? 1 : 0,
                  boxShadow:
                    phase >= 2
                      ? '0 0 40px 12px rgba(22,119,255,0.65), 0 0 80px 24px rgba(0,217,255,0.35)'
                      : '0 0 14px 4px rgba(22,119,255,0.6)',
                }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />

              {/* Phase 3+: "TENG." letter-by-letter reveal with blur+opacity */}
              <AnimatePresence>
                {phase >= 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {LETTERS.map((letter, i) => (
                      <motion.span
                        key={`${letter}-${i}`}
                        className="text-6xl sm:text-7xl font-black select-none tracking-tight"
                        style={{
                          color: letter === '.' ? '#1677FF' : '#F5F7FF',
                          textShadow:
                            letter === '.'
                              ? '0 0 30px rgba(22,119,255,0.85)'
                              : '0 0 22px rgba(245,247,255,0.28)',
                        }}
                        initial={{ opacity: 0, filter: 'blur(18px)', y: 24, scale: 0.85 }}
                        animate={{ opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }}
                        transition={{
                          delay: i * 0.08,
                          duration: 0.45,
                          ease: 'easeOut',
                        }}
                      >
                        {letter}
                      </motion.span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Phase 4+: Subtitle + Rotating Energy Ring + Counter */}
            <AnimatePresence>
              {phase >= 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center gap-5 mt-2"
                >
                  <p
                    className="text-xs font-semibold tracking-[0.4em] uppercase"
                    style={{
                      color: '#00D9FF',
                      textShadow: '0 0 12px rgba(0,217,255,0.5)',
                    }}
                  >
                    DIGITAL UNIVERSE
                  </p>

                  {/* Rotating energy ring (CSS border animation) */}
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <div
                      className="absolute inset-0 rounded-full border-2 border-transparent"
                      style={{
                        borderTopColor: '#1677FF',
                        borderRightColor: 'rgba(22,119,255,0.35)',
                        boxShadow: '0 0 18px rgba(22,119,255,0.35)',
                        animation: 'loadingRingSpin 1s linear infinite',
                      }}
                    />
                    <div
                      className="absolute inset-2 rounded-full border border-transparent"
                      style={{
                        borderBottomColor: '#00D9FF',
                        borderLeftColor: 'rgba(0,217,255,0.35)',
                        animation: 'loadingRingSpin 1.4s linear infinite reverse',
                      }}
                    />
                    <span className="text-xs font-bold tabular-nums text-[#F5F7FF]">
                      {progress}%
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-48 h-px bg-white/10 relative overflow-hidden rounded-full">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #1677FF, #00D9FF)',
                        boxShadow: '0 0 8px rgba(22,119,255,0.8)',
                      }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.08 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Subtle phase 1 indicator */}
          <AnimatePresence>
            {phase === 1 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                className="relative z-20 mt-4 text-[11px] tracking-[0.35em] text-white/40 uppercase"
              >
                Initializing
              </motion.p>
            )}
          </AnimatePresence>

          {/* Accessible Skip Button */}
          <motion.button
            type="button"
            onClick={() => finishIntro(false)}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            aria-label="Skip loading animation"
            className="fixed bottom-6 right-6 z-30 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold tracking-[0.2em] text-white/60 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/50 transition-all duration-200 uppercase"
          >
            SKIP →
          </motion.button>

          <style>{`
            @keyframes loadingRingSpin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
