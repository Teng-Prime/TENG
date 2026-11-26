'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { soundEngine } from '@/lib/soundEngine';

export interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  playHover: () => void;
  playClick: () => void;
  playWhoosh: () => void;
}

const DEFAULT_SOUND_CONTEXT: SoundContextValue = {
  enabled: false,
  toggle: () => {},
  playHover: () => {},
  playClick: () => {},
  playWhoosh: () => {},
};

const SoundContext = createContext<SoundContextValue>(DEFAULT_SOUND_CONTEXT);

const INTERACTIVE_SOUND_SELECTOR =
  'button, a, [role="button"], [data-cursor="project"], [data-cursor="explore"]';

export function SoundProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  // Always OFF by default — never autoplay audio
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Sync prefers-reduced-motion cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      soundEngine.setReducedMotion(motionQuery.matches);
    };

    syncMotion();
    motionQuery.addEventListener('change', syncMotion);
    return () => motionQuery.removeEventListener('change', syncMotion);
  }, []);

  // Pause/resume ambient drone cleanly when browser tab visibility changes
  useEffect(() => {
    const onVisibility = () => {
      soundEngine.handleVisibilityChange(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Lightweight document-level hover/click cues when sound is enabled
  useEffect(() => {
    if (!enabled) return;

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const interactive = target?.closest(INTERACTIVE_SOUND_SELECTOR);
      if (!interactive) return;

      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      if (related && interactive.contains(related)) return;

      soundEngine.playHover();
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target?.closest('button, a, [role="button"]')) return;
      soundEngine.playClick();
    };

    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('click', onClick, { passive: true });

    return () => {
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('click', onClick);
    };
  }, [enabled]);

  // Clean up audio engine on root unmount
  useEffect(() => {
    return () => {
      soundEngine.setEnabled(false);
    };
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      enabledRef.current = next;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  const playHover = useCallback(() => {
    if (!enabledRef.current) return;
    soundEngine.playHover();
  }, []);

  const playClick = useCallback(() => {
    if (!enabledRef.current) return;
    soundEngine.playClick();
  }, []);

  const playWhoosh = useCallback(() => {
    if (!enabledRef.current) return;
    soundEngine.playWhoosh();
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({
      enabled,
      toggle,
      playHover,
      playClick,
      playWhoosh,
    }),
    [enabled, toggle, playHover, playClick, playWhoosh]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  return useContext(SoundContext);
}

export default SoundProvider;
