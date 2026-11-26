'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { useSound } from '@/components/ui/SoundProvider';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface RippleWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  dataCursor?: string;
  ariaLabel?: string;
  target?: string;
  rel?: string;
  iconArrow?: boolean;
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-semibold shadow-lg',
  secondary:
    'bg-white/5 border border-white/20 text-brand-white font-medium backdrop-blur-md hover:border-brand-blue/60',
  ghost: 'bg-transparent text-brand-white font-medium',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  href,
  onClick,
  className,
  disabled,
  type = 'button',
  dataCursor = 'button',
  ariaLabel,
  target,
  rel,
  iconArrow = false,
}: ButtonProps): JSX.Element {
  const reducedMotion = Boolean(useReducedMotion());
  const { playHover, playClick } = useSound();

  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const rippleIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Magnetic hover effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  // Glow opacity
  const glowOpacity = useMotionValue(0);
  const glowSpring = useSpring(glowOpacity, { stiffness: 200, damping: 20 });

  function handleMouseEnter() {
    if (disabled) return;
    playHover();
  }

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (disabled || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    mouseX.set(deltaX * 0.24);
    mouseY.set(deltaY * 0.24);
    glowOpacity.set(1);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    glowOpacity.set(0);
  }

  function spawnRipple(e: React.MouseEvent<HTMLElement>) {
    if (disabled || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const relX = e.clientX > 0 ? e.clientX - rect.left : rect.width / 2;
    const relY = e.clientY > 0 ? e.clientY - rect.top : rect.height / 2;

    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-2), { id, x: relX, y: relY, size }]);

    const timer = window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 540);
    timersRef.current.push(timer);
  }

  function handleActionClick(e: React.MouseEvent<HTMLElement>) {
    if (disabled) return;
    spawnRipple(e);
    playClick();
    onClick?.();
  }

  const baseClasses = cn(
    'group relative inline-flex items-center justify-center rounded-xl overflow-hidden',
    'transition-colors duration-300 cursor-pointer select-none focus:outline-none',
    'focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-brand-bg',
    sizeClasses[size],
    variantClasses[variant],
    disabled && 'opacity-50 pointer-events-none',
    className
  );

  const sharedMotionProps = {
    style: reducedMotion ? undefined : { x, y },
    onMouseEnter: handleMouseEnter,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    initial: 'rest' as const,
    whileHover: reducedMotion ? undefined : ('hover' as const),
    whileTap: reducedMotion ? undefined : { scale: 0.96 },
    variants: {
      rest: { scale: 1 },
      hover: { scale: 1.03 },
    },
    transition: { type: 'spring', stiffness: 300, damping: 20 },
  };

  const inner = (
    <>
      {/* Animated glow ring on hover */}
      <motion.span
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          opacity: glowSpring,
          boxShadow:
            variant === 'primary'
              ? '0 0 24px 6px rgba(22,119,255,0.55), 0 0 48px 12px rgba(0,217,255,0.25), inset 0 0 0 1px rgba(0,217,255,0.6)'
              : '0 0 18px 2px rgba(22,119,255,0.28), inset 0 0 0 1px rgba(0,217,255,0.4)',
        }}
        aria-hidden
      />

      {/* Ghost animated underline */}
      {variant === 'ghost' && (
        <motion.span
          className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-brand-blue to-brand-cyan pointer-events-none"
          variants={{
            rest: { width: '0%' },
            hover: { width: '100%' },
          }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          aria-hidden
        />
      )}

      {/* Secondary inner glow */}
      {variant === 'secondary' && (
        <motion.span
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            opacity: glowSpring,
            background:
              'radial-gradient(ellipse at center, rgba(22,119,255,0.12) 0%, transparent 70%)',
          }}
          aria-hidden
        />
      )}

      {/* Click ripple wave */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            aria-hidden
            className="absolute rounded-full pointer-events-none"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
              translateX: '-50%',
              translateY: '-50%',
              background:
                variant === 'primary'
                  ? 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(0,217,255,0.18) 55%, transparent 75%)'
                  : 'radial-gradient(circle, rgba(0,217,255,0.38) 0%, rgba(22,119,255,0.16) 55%, transparent 75%)',
            }}
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 1.85, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.52, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      <span className="relative z-10 flex items-center gap-2 [&>svg]:transition-transform [&>svg]:duration-200 group-hover:[&>svg]:translate-x-0.5">
        {children}
        {iconArrow && (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
          >
            <path
              d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        data-cursor={dataCursor}
        onClick={handleActionClick}
        {...sharedMotionProps}
        className={baseClasses}
      >
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      data-cursor={dataCursor}
      onClick={handleActionClick}
      disabled={disabled}
      {...sharedMotionProps}
      className={baseClasses}
    >
      {inner}
    </motion.button>
  );
}
