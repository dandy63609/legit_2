// Shared Motion presets (MOTION_PLAN.md Section 4)
// Always pair with <MotionConfig reducedMotion="user"> at app root.

export const EASE_UI = [0.2, 0, 0, 1] as const;
export const EASE_EXIT = [0.3, 0, 1, 1] as const;
export const EASE_TREE = [0.16, 1, 0.3, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.9,
};

export const SPRING_TUNAS_POP = {
  type: "spring" as const,
  stiffness: 320,
  damping: 22,
  mass: 0.85,
};

export const SPRING_WHEEL = {
  type: "spring" as const,
  stiffness: 280,
  damping: 28,
  mass: 1,
};
