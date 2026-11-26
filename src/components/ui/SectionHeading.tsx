'use client';

import React from 'react';
import { motion, useInView } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function SectionHeading({
  title,
  subtitle,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  const alignClass = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={cn('flex flex-col gap-4', alignClass, className)}
    >
      {/* Subtitle badge */}
      {subtitle && (
        <motion.div variants={itemVariants} className="flex items-center gap-3">
          {align === 'left' && (
            <span className="h-px w-8 bg-gradient-to-r from-brand-blue to-brand-cyan" />
          )}
          <span className="text-sm font-mono uppercase tracking-widest text-brand-cyan">
            {subtitle}
          </span>
          {align === 'center' && (
            <>
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-brand-cyan order-first" />
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-brand-cyan" />
            </>
          )}
        </motion.div>
      )}

      {/* Main title */}
      <motion.h2
        variants={itemVariants}
        className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-none"
      >
        <span
          className="bg-gradient-to-br from-brand-white via-white/90 to-white/50 bg-clip-text text-transparent"
        >
          {title}
        </span>
      </motion.h2>

      {/* Accent line */}
      <motion.div
        variants={itemVariants}
        className={cn(
          'flex items-center gap-2',
          align === 'center' && 'justify-center'
        )}
      >
        <span className="h-px w-16 bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full" />
        <span className="h-1 w-1 rounded-full bg-brand-cyan" />
        <span className="h-px w-6 bg-brand-cyan/40 rounded-full" />
      </motion.div>

      {/* Description */}
      {description && (
        <motion.p
          variants={itemVariants}
          className={cn(
            'text-white/50 text-lg leading-relaxed max-w-2xl',
            align === 'center' && 'mx-auto'
          )}
        >
          {description}
        </motion.p>
      )}
    </motion.div>
  );
}
