'use client';

import { useEffect, useState } from 'react';

export type PerformanceTier = 'high' | 'medium' | 'low';

export interface PerformanceTierState {
  tier: PerformanceTier;
  isDesktop: boolean;
  isTablet: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  particleScale: number;
}

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
};

function computeParticleScale(
  tier: PerformanceTier,
  reducedMotion: boolean,
  isTablet: boolean
): number {
  if (reducedMotion) return 0.2;
  if (tier === 'low') return 0.35;
  if (tier === 'medium') return isTablet ? 0.55 : 0.65;
  return 1;
}

function getBaselineSnapshot(): PerformanceTierState {
  const width = window.innerWidth;
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isMobile = width < 768;

  const reducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const nav = navigator as NavigatorWithMemory;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;

  let tier: PerformanceTier = 'high';
  if (reducedMotion || isMobile || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (isTablet || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  return {
    tier,
    isDesktop,
    isTablet,
    isMobile,
    reducedMotion,
    particleScale: computeParticleScale(tier, reducedMotion, isTablet),
  };
}

export function usePerformanceTier(): PerformanceTierState {
  // Deterministic SSR-safe defaults; actual hardware/viewport read after mount
  const [state, setState] = useState<PerformanceTierState>({
    tier: 'high',
    isDesktop: true,
    isTablet: false,
    isMobile: false,
    reducedMotion: false,
    particleScale: 1,
  });

  // Track viewport, reduced-motion, and baseline hardware capabilities
  useEffect(() => {
    const motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    const update = () => {
      const baseline = getBaselineSnapshot();
      setState((prev) => {
        // Never promote above an FPS-downgraded tier unless viewport/motion forced low
        const order: Record<PerformanceTier, number> = { low: 0, medium: 1, high: 2 };
        const nextTier =
          order[baseline.tier] < order[prev.tier] ? baseline.tier : prev.tier;
        const resolvedTier = baseline.reducedMotion ? 'low' : nextTier;
        return {
          ...baseline,
          tier: resolvedTier,
          particleScale: computeParticleScale(
            resolvedTier,
            baseline.reducedMotion,
            baseline.isTablet
          ),
        };
      });
    };

    // Initial baseline sync on mount
    setState(getBaselineSnapshot());

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(update, 160);
    };

    window.addEventListener('resize', onResize, { passive: true });
    motionQuery?.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', onResize);
      motionQuery?.removeEventListener('change', update);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    };
  }, []);

  // Lightweight RAF frame-drop detector: steps tier down if sustained FPS < 38fps
  useEffect(() => {
    if (state.reducedMotion || state.tier === 'low') return;

    let rafId = 0;
    let startDelayId: number | null = null;
    let frames = 0;
    let windowStart = 0;
    let lastTime = 0;
    let consecutiveSlowWindows = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;

      if (document.hidden) {
        windowStart = now;
        lastTime = now;
        frames = 0;
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (windowStart === 0) {
        windowStart = now;
        lastTime = now;
      }

      const delta = now - lastTime;
      lastTime = now;

      // Ignore huge pauses from tab switches or GC freezes
      if (delta < 250) {
        frames += 1;
      }

      const elapsed = now - windowStart;
      if (elapsed >= 1500) {
        const fps = (frames * 1000) / elapsed;
        if (fps < 38 && frames > 5) {
          consecutiveSlowWindows += 1;
        } else {
          consecutiveSlowWindows = 0;
        }

        if (consecutiveSlowWindows >= 2) {
          consecutiveSlowWindows = 0;
          setState((prev) => {
            if (prev.tier === 'low') return prev;
            const nextTier: PerformanceTier =
              prev.tier === 'high' ? 'medium' : 'low';
            return {
              ...prev,
              tier: nextTier,
              particleScale: computeParticleScale(
                nextTier,
                prev.reducedMotion,
                prev.isTablet
              ),
            };
          });
        }

        windowStart = now;
        frames = 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    // Wait 1.4s after mount so initial bundle/WebGL shader compile doesn't cause false downgrade
    startDelayId = window.setTimeout(() => {
      if (!cancelled) {
        rafId = requestAnimationFrame(tick);
      }
    }, 1400);

    return () => {
      cancelled = true;
      if (startDelayId !== null) window.clearTimeout(startDelayId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [state.reducedMotion, state.tier]);

  return state;
}

export default usePerformanceTier;
