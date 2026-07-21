import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Parity with web `useAnimatedModal`: keep mounted while closing animates out.
 */
export const OVERLAY_ANIMATION_MS = 320;

export function useAnimatedOverlay(
  isOpen: boolean,
  onClose: () => void,
  duration = OVERLAY_ANIMATION_MS
) {
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const progress = useRef(new Animated.Value(isOpen ? 1 : 0)).current;
  const isMountedRef = useRef(isOpen);
  const isClosingRef = useRef(false);
  const openGeneration = useRef(0);

  useEffect(() => {
    isMountedRef.current = isMounted;
  }, [isMounted]);

  useEffect(() => {
    isClosingRef.current = isClosing;
  }, [isClosing]);

  useEffect(() => {
    if (isOpen) {
      openGeneration.current += 1;
      progress.stopAnimation();
      setIsMounted(true);
      setIsClosing(false);
      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      return;
    }

    if (!isMountedRef.current) return;

    const generation = openGeneration.current;
    setIsClosing(true);
    Animated.timing(progress, {
      toValue: 0,
      duration,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      // Ignore stale close animations after a re-open.
      if (!finished || generation !== openGeneration.current) return;
      setIsMounted(false);
      setIsClosing(false);
    });
    // Do not depend on isMounted — that cancelled close timers and left ghost Modals.
  }, [duration, isOpen, progress]);

  const handleClose = useCallback(() => {
    if (!isClosingRef.current) onClose();
  }, [onClose]);

  const isVisible = isMounted && !isClosing;

  return {
    isMounted,
    isClosing,
    isVisible,
    handleClose,
    progress,
  };
}
