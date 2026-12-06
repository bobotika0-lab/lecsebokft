import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export const ARCHITECTURAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  amount?: number | 'some' | 'all';
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  duration = 0.7,
  amount = 0.14,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration,
        delay,
        ease: ARCHITECTURAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface EyebrowProps {
  children: ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
}

export function Eyebrow({
  children,
  tone = 'dark',
  className = '',
}: EyebrowProps) {
  return (
    <p
      className={`flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.19em] ${
        tone === 'light' ? 'text-white/78' : 'text-ink-secondary'
      } ${className}`}
    >
      <span
        className="inline-block h-px w-[23px] shrink-0 bg-accent"
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}
