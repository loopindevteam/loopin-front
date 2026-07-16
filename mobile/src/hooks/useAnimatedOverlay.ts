import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Parity with web `useAnimatedModal`: keep mounted while closing animates out.
 */
export function useAnimatedOverlay(isOpen: boolean, onClose: () => void, duration = 320) {
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const progress = useRef(new Animated.Value(isOpen ? 1 : 0)).current;
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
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

    if (!isMounted) return;

    setIsClosing(true);
    Animated.timing(progress, {
      toValue: 0,
      duration,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start();

    closeTimer.current = setTimeout(() => {
      setIsMounted(false);
      setIsClosing(false);
      closeTimer.current = null;
    }, duration);

    return () => {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
    };
  }, [duration, isMounted, isOpen, progress]);

  const handleClose = useCallback(() => {
    if (!isClosing) onClose();
  }, [isClosing, onClose]);

  const isVisible = isMounted && !isClosing;

  return {
    isMounted,
    isClosing,
    isVisible,
    handleClose,
    progress,
  };
}
