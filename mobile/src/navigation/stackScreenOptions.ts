/**
 * Shared stack options so swipe-back matches the header arrow (pop animation).
 */
export const stackGestureScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right' as const,
  animationTypeForReplace: 'pop' as const,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
  gestureDirection: 'horizontal' as const,
};
