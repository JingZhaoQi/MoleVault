/**
 * Shared motion tokens — Impeccable design system
 * Duration: 100/300/500 rule
 * Easing: Quart out (smooth entrance), Quart in (smooth exit)
 */

export const ease = {
  out: [0.25, 1, 0.5, 1] as const,
  in: [0.7, 0, 0.84, 0] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const duration = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  slower: 0.5,
};

/** Page-level enter/exit variants */
export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const pageTransition = {
  duration: duration.slow,
  ease: ease.out,
};

/** Staggered container + item variants for lists */
export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: ease.out },
  },
};

/** Nav indicator spring config */
export const navSpring = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
};
