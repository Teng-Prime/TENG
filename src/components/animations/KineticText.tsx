'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

export type KineticMode = 'chars' | 'words' | 'tracking' | 'scrub' | 'glitch';

export interface KineticTextProps {
  text: string;
  mode?: KineticMode;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  triggerOnMount?: boolean;
  stagger?: number;
  style?: React.CSSProperties;
}

export default function KineticText({
  text,
  mode = 'words',
  className,
  delay = 0,
  as: Tag = 'p',
  triggerOnMount = false,
  stagger,
  style,
}: KineticTextProps): JSX.Element {
  const containerRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [glitchPulse, setGlitchPulse] = useState(false);
  const glitchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current !== null) {
        window.clearTimeout(glitchTimerRef.current);
      }
    };
  }, []);

  const wordTokens = useMemo(() => text.split(' '), [text]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      const scrollConfig = triggerOnMount
        ? undefined
        : {
            trigger: root,
            start: 'top 88%',
            once: true,
          };

      if (mode === 'chars') {
        const chars = root.querySelectorAll<HTMLElement>('[data-kt-char]');
        if (chars.length === 0) return;

        gsap.fromTo(
          chars,
          {
            yPercent: 115,
            rotateX: -62,
            opacity: 0,
            filter: 'blur(5px)',
          },
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.72,
            ease: 'power3.out',
            delay,
            stagger: stagger ?? 0.026,
            clearProps: 'filter,transform',
            scrollTrigger: scrollConfig,
          }
        );
      } else if (mode === 'words') {
        const words = root.querySelectorAll<HTMLElement>('[data-kt-word]');
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          {
            yPercent: 112,
            skewY: 4,
            opacity: 0,
          },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power4.out',
            delay,
            stagger: stagger ?? 0.055,
            clearProps: 'transform',
            scrollTrigger: scrollConfig,
          }
        );
      } else if (mode === 'tracking') {
        const target = root.querySelector<HTMLElement>('[data-kt-track]');
        if (!target) return;

        const computedTracking = window.getComputedStyle(target).letterSpacing;
        const targetTracking =
          computedTracking && computedTracking !== 'normal' ? computedTracking : '0em';

        gsap.fromTo(
          target,
          {
            letterSpacing: '0.28em',
            opacity: 0,
            filter: 'blur(8px)',
            scale: 0.98,
          },
          {
            letterSpacing: targetTracking,
            opacity: 1,
            filter: 'blur(0px)',
            scale: 1,
            duration: 0.92,
            ease: 'expo.out',
            delay,
            clearProps: 'letterSpacing,filter,transform',
            scrollTrigger: scrollConfig,
          }
        );
      } else if (mode === 'scrub') {
        const target = root.querySelector<HTMLElement>('[data-kt-scrub]');
        if (!target) return;

        if (triggerOnMount) {
          gsap.fromTo(
            target,
            { x: -24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              delay,
              clearProps: 'transform',
            }
          );
        } else {
          gsap.fromTo(
            target,
            { x: -28, opacity: 0.35 },
            {
              x: 16,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top 92%',
                end: 'bottom 20%',
                scrub: 0.85,
              },
            }
          );
        }
      } else if (mode === 'glitch') {
        const main = root.querySelector<HTMLElement>('[data-kt-glitch-main]');
        const cyanGhost = root.querySelector<HTMLElement>('[data-kt-glitch-cyan]');
        const purpleGhost = root.querySelector<HTMLElement>('[data-kt-glitch-purple]');
        if (!main) return;

        const tl = gsap.timeline({
          delay,
          scrollTrigger: scrollConfig,
        });

        tl.fromTo(
          main,
          { opacity: 0, x: -6, filter: 'blur(4px)' },
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'filter,transform',
          }
        );

        if (cyanGhost && purpleGhost) {
          tl.fromTo(
            cyanGhost,
            { opacity: 0, x: 0 },
            {
              opacity: 0.65,
              x: 3,
              duration: 0.12,
              yoyo: true,
              repeat: 1,
              ease: 'steps(2)',
            },
            0.06
          )
            .fromTo(
              purpleGhost,
              { opacity: 0, x: 0 },
              {
                opacity: 0.55,
                x: -3,
                duration: 0.12,
                yoyo: true,
                repeat: 1,
                ease: 'steps(2)',
              },
              0.08
            )
            .set([cyanGhost, purpleGhost], { opacity: 0, x: 0 });
        }
      }
    }, root);

    return () => ctx.revert();
  }, [text, mode, delay, triggerOnMount, stagger, reducedMotion]);

  const triggerHoverGlitch = () => {
    if (mode !== 'glitch' || reducedMotion) return;
    setGlitchPulse(true);
    if (glitchTimerRef.current !== null) {
      window.clearTimeout(glitchTimerRef.current);
    }
    glitchTimerRef.current = window.setTimeout(() => {
      setGlitchPulse(false);
    }, 260);
  };

  const setRef = (node: HTMLElement | null) => {
    containerRef.current = node;
  };

  const isInlineTag = Tag === 'span';

  return (
    <Tag
      ref={setRef as React.Ref<never>}
      aria-label={text}
      onMouseEnter={mode === 'glitch' ? triggerHoverGlitch : undefined}
      className={cn(
        'relative',
        isInlineTag ? 'inline-block' : 'block',
        mode === 'chars' && 'perspective-1000',
        className
      )}
      style={style}
    >
      <span className="sr-only">{text}</span>

      {reducedMotion ? (
        <span aria-hidden="true">{text}</span>
      ) : mode === 'chars' ? (
        <span
          aria-hidden="true"
          className="inline-flex flex-wrap gap-x-[0.28em]"
          style={{ perspective: '900px' }}
        >
          {wordTokens.map((word, wIdx) => (
            <span
              key={`${word}-${wIdx}`}
              className="inline-flex whitespace-nowrap overflow-hidden pb-[0.06em]"
            >
              {Array.from(word).map((char, cIdx) => (
                <span
                  key={`${wIdx}-${cIdx}`}
                  data-kt-char
                  className="inline-block will-change-transform"
                  style={{ transformOrigin: '50% 100%' }}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </span>
      ) : mode === 'words' ? (
        <span aria-hidden="true" className="inline-flex flex-wrap gap-x-[0.28em] gap-y-[0.06em]">
          {wordTokens.map((word, wIdx) => (
            <span
              key={`${word}-${wIdx}`}
              className="inline-block overflow-hidden align-bottom pb-[0.05em]"
            >
              <span data-kt-word className="inline-block will-change-transform">
                {word}
              </span>
            </span>
          ))}
        </span>
      ) : mode === 'tracking' ? (
        <span aria-hidden="true" data-kt-track className="inline-block will-change-transform">
          {text}
        </span>
      ) : mode === 'scrub' ? (
        <span aria-hidden="true" data-kt-scrub className="inline-block will-change-transform">
          {text}
        </span>
      ) : (
        <span aria-hidden="true" className="relative inline-block">
          <span data-kt-glitch-main className="relative z-10 inline-block">
            {text}
          </span>
          <span
            data-kt-glitch-cyan
            className={cn(
              'pointer-events-none absolute inset-0 select-none text-[#00D9FF] transition-all duration-150',
              glitchPulse ? 'opacity-60 translate-x-[2px] -translate-y-[1px]' : 'opacity-0'
            )}
          >
            {text}
          </span>
          <span
            data-kt-glitch-purple
            className={cn(
              'pointer-events-none absolute inset-0 select-none text-[#855CFF] transition-all duration-150',
              glitchPulse ? 'opacity-50 -translate-x-[2px] translate-y-[1px]' : 'opacity-0'
            )}
          >
            {text}
          </span>
        </span>
      )}
    </Tag>
  );
}
