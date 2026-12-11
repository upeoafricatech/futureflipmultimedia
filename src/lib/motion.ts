export const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export const duration = {
  instant: 0.12,
  fast: 0.2,
  base: 0.45,
  slow: 0.7,
  dramatic: 1.1,
} as const;

export const spring = {
  snappy: { type: "spring" as const, stiffness: 420, damping: 32 },
  soft: { type: "spring" as const, stiffness: 180, damping: 24 },
  heavy: { type: "spring" as const, stiffness: 120, damping: 20 },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: easeOutExpo },
  },
};

export const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.base, ease: easeOutExpo },
  },
};
