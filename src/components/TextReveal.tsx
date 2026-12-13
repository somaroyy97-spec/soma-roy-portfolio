import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface MaskedLineRevealProps {
  children: React.ReactNode;
  ready: boolean;
  isReduced: boolean;
  delay?: number;
  duration?: number;
  className?: string;
  maskClassName?: string;
}

/**
 * Masked upward line reveal for primary hero headlines.
 * Keeps descenders/italics unclipped and remains visible immediately under reduced motion.
 */
export const MaskedLineReveal: React.FC<MaskedLineRevealProps> = ({
  children,
  ready,
  isReduced,
  delay = 0,
  duration = 0.46,
  className = '',
  maskClassName = '',
}) => {
  if (isReduced) {
    return (
      <span
        data-reveal-state="visible"
        className={`block ${maskClassName} ${className}`.trim()}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      data-reveal-state={ready ? 'visible' : 'pending'}
      className={`block overflow-hidden pb-[0.06em] -mb-[0.06em] ${maskClassName}`.trim()}
    >
      <motion.span
        initial={{ y: '108%', opacity: 0.001 }}
        animate={ready ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0.001 }}
        transition={{
          duration,
          delay: ready ? delay : 0,
          ease: EDITORIAL_EASE,
        }}
        className={`block will-change-transform ${className}`.trim()}
      >
        {children}
      </motion.span>
    </span>
  );
};

interface HeroUnitRevealProps {
  children: React.ReactNode;
  ready: boolean;
  isReduced: boolean;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}

/**
 * Gentle fade + short upward movement for hero kicker, subtitle, and CTA units.
 * Begins only after the intro overlay clears (or immediately when skipped).
 */
export const HeroUnitReveal: React.FC<HeroUnitRevealProps> = ({
  children,
  ready,
  isReduced,
  delay = 0,
  duration = 0.42,
  y = 12,
  className = '',
}) => {
  if (isReduced) {
    return (
      <div data-reveal-state="visible" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-reveal-state={ready ? 'visible' : 'pending'}
      initial={{ opacity: 0, y }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration,
        delay: ready ? delay : 0,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollTextRevealProps {
  children: React.ReactNode;
  isReduced: boolean;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'header' | 'figcaption';
}

/**
 * Reusable scroll-triggered text reveal unit.
 * - Triggers once when the element first enters the viewport and remains visible thereafter.
 * - Immediately reveals on keyboard focus, hash navigation (#projects, etc.), reduced motion,
 *   or if IntersectionObserver is unavailable.
 * - Preserves full readability by animating cohesive text units (headings, paragraphs, cards, CTAs).
 */
export const ScrollTextReveal: React.FC<ScrollTextRevealProps> = ({
  children,
  isReduced,
  delay = 0,
  duration = 0.48,
  y = 14,
  className = '',
  as = 'div',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const canAnimate =
    typeof window !== 'undefined' &&
    typeof IntersectionObserver !== 'undefined' &&
    !isReduced;

  const [revealed, setRevealed] = useState<boolean>(() => !canAnimate);

  useEffect(() => {
    if (isReduced || !canAnimate) {
      setRevealed(true);
      return;
    }
    if (revealed) return;

    const el = ref.current;
    if (!el) {
      setRevealed(true);
      return;
    }

    const revealIfInOrAboveView = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      // Reveal if intersecting viewport or already scrolled past (e.g. menu jump / direct hash)
      if (rect.top <= vh * 0.98 && rect.bottom >= -40) {
        setRevealed(true);
        return true;
      }
      if (rect.bottom < 0) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    const revealIfTargetHash = () => {
      const rawHash = window.location.hash.replace('#', '');
      if (!rawHash) return false;
      const target = document.getElementById(rawHash);
      if (target && (target === el || target.contains(el))) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (revealIfInOrAboveView() || revealIfTargetHash()) {
      return;
    }

    let observer: IntersectionObserver | null = null;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              setRevealed(true);
              observer?.disconnect();
              break;
            }
          }
        },
        {
          threshold: 0.01,
          rootMargin: '0px 0px -3% 0px',
        },
      );
      observer.observe(el);
    } catch {
      // Fallback: keep text visible if observer cannot initialize
      setRevealed(true);
    }

    const onHashOrScroll = () => {
      if (revealIfTargetHash() || revealIfInOrAboveView()) {
        observer?.disconnect();
      }
    };

    window.addEventListener('hashchange', onHashOrScroll);
    window.addEventListener('scroll', onHashOrScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('hashchange', onHashOrScroll);
      window.removeEventListener('scroll', onHashOrScroll);
    };
  }, [canAnimate, isReduced, revealed]);

  const handleFocusCapture = () => {
    if (!revealed) {
      setRevealed(true);
    }
  };

  if (isReduced || !canAnimate) {
    const StaticTag = as;
    return (
      <StaticTag data-reveal-state="visible" className={className}>
        {children}
      </StaticTag>
    );
  }

  const MotionTag =
    as === 'header' ? motion.header : as === 'figcaption' ? motion.figcaption : motion.div;

  return (
    <MotionTag
      ref={ref as React.RefObject<never>}
      data-reveal-state={revealed ? 'visible' : 'pending'}
      onFocusCapture={handleFocusCapture}
      initial={{ opacity: 0, y }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration,
        delay: revealed ? delay : 0,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
};
