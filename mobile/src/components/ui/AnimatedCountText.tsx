import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, type StyleProp, type TextStyle } from 'react-native';
import { AppText, type AppTextVariant } from './AppText';

type AnimatedCountTextProps = {
  value: number;
  /** Defaults to 450ms — fast count-up. */
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  /** Fraction digits. Auto: 0 for integers, up to 2 when value has decimals. */
  decimals?: number;
  variant?: AppTextVariant;
  muted?: boolean;
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
};

/**
 * Reusable fast count-up/down for points and hero metrics.
 * Respects system "Reduce Motion".
 */
export function AnimatedCountText({
  value,
  durationMs = 450,
  prefix = '',
  suffix = '',
  decimals,
  variant = 'captionMedium',
  muted = false,
  numberOfLines = 1,
  style,
}: AnimatedCountTextProps) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState(safeValue);
  const [reduceMotion, setReduceMotion] = useState(false);
  const fromRef = useRef(safeValue);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (frameRef.current != null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (reduceMotion || durationMs <= 0) {
      fromRef.current = safeValue;
      setDisplay(safeValue);
      return;
    }

    const from = fromRef.current;
    const to = safeValue;
    if (from === to) {
      setDisplay(to);
      return;
    }

    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      const next = from + (to - from) * eased;
      setDisplay(next);
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
        setDisplay(to);
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current != null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      fromRef.current = to;
    };
  }, [durationMs, reduceMotion, safeValue]);

  const fractionDigits = decimals ?? (Number.isInteger(safeValue) ? 0 : 2);
  const formatted = display.toLocaleString('es-AR', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  });

  return (
    <AppText variant={variant} muted={muted} numberOfLines={numberOfLines} style={style}>
      {prefix}
      {formatted}
      {suffix}
    </AppText>
  );
}
