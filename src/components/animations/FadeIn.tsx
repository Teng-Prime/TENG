'use client';

import React, { useRef } from 'react';
import { motion, useInView, Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  direction?: Direction;
  className?: string;
  once?: boolean;
  duration?: number;
  amount?: number | 'some' | 'all';
}

function getInitial(direction: Direction) {
  switch (direction) {
    case 'up':    return { opacity: 0, y: 40 };
    case 'down':  return { opacity: 0, y: -40 };
    case 'left':  return { opacity: 0, x: 40 };
    case 'right': return { opacity: 0, x: -40 };
    case 'none':  return { opacity: 0 };
  }
}

function getAnimate(direction: Direction) {
  switch (direction) {
    case 'up':
    case 'down':
      return { opacity: 1, y: 0 };
    case 'left':
    case 'right':
      return { opacity: 1, x: 0 };
    case 'none':
      return { opacity: 1 };
  }
}

export default function FadeIn({
  children,
  delay = 0,
  direction = 'up',
  className,
  once = true,
  duration = 0.6,
  amount = 0.15,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  return (
    <motion.div
      ref={ref}
      initial={getInitial(direction)}
      animate={isInView ? getAnimate(direction) : getInitial(direction)}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  );
}
