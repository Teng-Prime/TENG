'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
  as?: keyof JSX.IntrinsicElements;
}

export default function GlassCard({
  children,
  className,
  hover = false,
  glow = false,
  onClick,
}: GlassCardProps) {
  return (
    <motion.div
      onClick={onClick}
      className={cn(
        'relative rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10',
        hover && 'cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
      whileHover={
        hover
          ? {
              y: -6,
              transition: { type: 'spring', stiffness: 300, damping: 20 },
            }
          : undefined
      }
      style={
        glow
          ? {
              boxShadow:
                '0 0 0 1px rgba(22,119,255,0.35), 0 0 24px 2px rgba(22,119,255,0.15)',
            }
          : undefined
      }
    >
      {/* Subtle inner gradient */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%)',
        }}
        aria-hidden
      />

      {/* Glow overlay on hover */}
      {glow && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at top left, rgba(22,119,255,0.08) 0%, transparent 60%)',
          }}
          aria-hidden
        />
      )}

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
