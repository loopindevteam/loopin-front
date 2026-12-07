import { AccessibilityInfo, Easing } from 'react-native';

/** Shared timings. Enter is slightly longer than exit so closes feel responsive. */
export const duration = {
  fast: 160,
  base: 240,
  slow: 360,
} as const;

/** One decelerating curve for entrances, one accelerating curve for exits. */
export const easing = {
  enter: Easing.bezier(0.2, 0.8, 0.2, 1),
  exit: Easing.bezier(0.4, 0, 1, 1),
  standard: Easing.bezier(0.2, 0, 0, 1),
} as const;

/** Calm spring used for snaps and icon pops. */
export const spring = {
  friction: 8,
  tension: 90,
} as const;

/** Delay between sibling entrance animations. */
export const stagger = 60;

let reduceMotion = false;

void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
  reduceMotion = enabled;
});

AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
  reduceMotion = enabled;
});

export function motionDuration(ms: number) {
  return reduceMotion ? 0 : ms;
}

export function prefersReducedMotion() {
  return reduceMotion;
}
