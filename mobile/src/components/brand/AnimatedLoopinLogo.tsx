import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { duration, easing, motionDuration, stagger } from '@/theme/motion';
import Svg, { G, Path, Rect } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

const ROSE = '#ff6b81';
const VIOLET = '#7b61ff';
const VIEW_W = 447.65;
const VIEW_H = 146.94;
const VIEW_PAD_X = 24;
const VIEW_PAD_Y = 16;

/** Longitud aprox. del path del infinito (equivalente a getTotalLength en web). */
const INFINITY_LENGTH = 900;

const INFINITY_D =
  'M164.22,43.43c28.65-26.99,71.42-4.97,68.03,33.82-1.67,19.13-17,34.92-36.37,35.95-17.14.91-30.97-7.82-39.69-22.06l10.22-15.2c7.44,14.44,22.1,26.92,38.39,16.14,20.56-13.61,5.6-50.49-19.75-41.44-19.38,6.92-27.94,48.19-53.6,59.33-28.03,12.17-57.04-8.55-56.02-38.78,1.43-42.73,55.81-53.55,76.12-17.68l-9.62,16.3c-7.69-13.43-22.45-27.63-38.29-16.03-24.96,18.29,3.63,61.84,30.24,32.46,11.8-13.02,17.37-30.57,30.35-42.8Z';

/** Centro del infinito (bbox), mismo criterio que la landing GSAP. */
const INFINITY_CENTER = { x: 160, y: 74 };

type LetterShape =
  | { kind: 'path'; d: string; cx: number; cy: number }
  | { kind: 'rect'; x: number; y: number; width: number; height: number; cx: number; cy: number };

/**
 * Piezas violetas del wordmark + centros de bbox (como getBBox en web).
 * Orden = stagger de aparición.
 */
const LETTERS: LetterShape[] = [
  {
    kind: 'path',
    d: 'M8.65,113.5V10.8h23.07v102.7H8.65ZM28.9,113.5v-20.26h43.05v20.26H28.9Z',
    cx: 40.3,
    cy: 62.15,
  },
  {
    kind: 'path',
    d: 'M239.78,141.63V36.4h17.87v33.34l-2.39-.14c.37-7.69,1.97-14.19,4.78-19.48,2.81-5.3,6.61-9.29,11.4-11.96,4.78-2.67,10.18-4.01,16.18-4.01,5.35,0,10.2.98,14.56,2.95,4.36,1.97,8.11,4.71,11.25,8.23,3.14,3.52,5.53,7.65,7.17,12.38,1.64,4.74,2.46,9.92,2.46,15.55v3.24c0,5.53-.8,10.72-2.39,15.55-1.6,4.83-3.92,9.03-6.96,12.59-3.05,3.57-6.75,6.36-11.11,8.37-4.36,2.02-9.36,3.02-14.98,3.02s-11.04-1.2-15.69-3.59c-4.64-2.39-8.37-6.05-11.18-10.97-2.81-4.92-4.36-11.18-4.64-18.78l6.19,8.44v50.51h-22.51ZM281.29,97.18c3.84,0,7.2-.94,10.06-2.81,2.86-1.88,5.09-4.5,6.68-7.88,1.59-3.38,2.39-7.27,2.39-11.68s-.8-8.25-2.39-11.54c-1.6-3.28-3.8-5.84-6.61-7.67-2.81-1.83-6.19-2.74-10.13-2.74-3.38,0-6.57.8-9.57,2.39-3,1.6-5.42,3.87-7.25,6.82-1.83,2.95-2.74,6.54-2.74,10.76v5.21c0,4.03.96,7.48,2.88,10.34,1.92,2.86,4.38,5.04,7.39,6.54,3,1.5,6.1,2.25,9.29,2.25Z',
    cx: 281.3,
    cy: 89,
  },
  { kind: 'rect', x: 326.01, y: 36.4, width: 32.78, height: 16.6, cx: 342.4, cy: 44.7 },
  {
    kind: 'path',
    d: 'M345,28.8c-4.22,0-7.34-1.1-9.36-3.31-2.02-2.2-3.02-4.99-3.02-8.37s1.01-6.31,3.02-8.51c2.02-2.2,5.13-3.31,9.36-3.31s7.34,1.1,9.36,3.31c2.02,2.2,3.02,5.04,3.02,8.51s-1.01,6.17-3.02,8.37c-2.02,2.2-5.13,3.31-9.36,3.31Z',
    cx: 345,
    cy: 17.1,
  },
  { kind: 'rect', x: 336.28, y: 36.4, width: 22.51, height: 77.1, cx: 347.5, cy: 75 },
  {
    kind: 'path',
    d: 'M366.41,113.5V36.4h17.87v33.06h-1.27c0-7.88,1.01-14.44,3.02-19.7,2.02-5.25,5.09-9.19,9.21-11.82,4.13-2.62,9.14-3.94,15.05-3.94h.98c9,0,15.87,2.93,20.61,8.79,4.74,5.86,7.1,14.75,7.1,26.66v44.03h-22.51v-45.3c0-4.13-1.22-7.5-3.66-10.13-2.44-2.62-5.72-3.94-9.85-3.94s-7.62,1.34-10.2,4.01c-2.58,2.67-3.87,6.17-3.87,10.48v44.88h-22.51Z',
    cx: 408,
    cy: 75,
  },
];

/** Duración total del intro (~landing: 1 + 0.4 + 0.15 + 0.8 + stagger). */
export const BRAND_INTRO_MS = 2400;

type AnimatedLoopinLogoProps = {
  onIntroComplete?: () => void;
  onAnimationComplete?: () => void;
};

/**
 * Port mobile de `src/components/landing/AnimatedLogo.tsx`:
 * 1) dibuja el infinito (stroke) → fill
 * 2) letras emergen desde el centro del infinito con stagger
 */
export function AnimatedLoopinLogo({
  onIntroComplete,
  onAnimationComplete,
}: AnimatedLoopinLogoProps) {
  const doneRef = useRef(onIntroComplete ?? onAnimationComplete);
  doneRef.current = onIntroComplete ?? onAnimationComplete;

  const dashOffset = useRef(new Animated.Value(INFINITY_LENGTH)).current;
  const fillOpacity = useRef(new Animated.Value(0)).current;
  const strokeOpacity = useRef(new Animated.Value(1)).current;

  const letterAnims = useMemo(
    () =>
      LETTERS.map((letter) => ({
        letter,
        dx: INFINITY_CENTER.x - letter.cx,
        dy: INFINITY_CENTER.y - letter.cy,
        progress: new Animated.Value(0),
      })),
    []
  );

  useEffect(() => {
    const letterTimings = letterAnims.map(({ progress }, index) =>
      Animated.timing(progress, {
        toValue: 1,
        duration: motionDuration(duration.slow * 2),
        delay: motionDuration(index * stagger),
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: false,
      })
    );

    const timeline = Animated.sequence([
      // Fase 1: dibujar infinito
      Animated.timing(dashOffset, {
        toValue: 0,
        duration: motionDuration(duration.slow * 3),
        easing: easing.standard,
        useNativeDriver: false,
      }),
      Animated.parallel([
        Animated.timing(fillOpacity, {
          toValue: 1,
          duration: motionDuration(duration.slow),
          easing: easing.enter,
          useNativeDriver: false,
        }),
        Animated.timing(strokeOpacity, {
          toValue: 0,
          duration: motionDuration(duration.slow),
          easing: easing.exit,
          useNativeDriver: false,
        }),
      ]),
      Animated.delay(motionDuration(duration.fast)),
      // Fase 2: letras
      Animated.parallel(letterTimings),
    ]);

    timeline.start(({ finished }) => {
      if (finished) {
        doneRef.current?.();
      }
    });

    return () => {
      timeline.stop();
    };
  }, [dashOffset, fillOpacity, letterAnims, strokeOpacity]);

  return (
    <View
      accessibilityLabel="Loopin"
      accessibilityRole="image"
      style={styles.wrap}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`${-VIEW_PAD_X} ${-VIEW_PAD_Y} ${VIEW_W + VIEW_PAD_X * 2} ${VIEW_H + VIEW_PAD_Y * 2}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {letterAnims.map(({ letter, dx, dy, progress }, index) => {
          const translateX = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [dx, 0],
          });
          const translateY = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [dy, 0],
          });
          const scale = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.01, 1],
          });
          const opacity = progress.interpolate({
            inputRange: [0, 0.05, 1],
            outputRange: [0, 1, 1],
          });

          return (
            <AnimatedG
              key={`letter-${index}`}
              opacity={opacity}
              originX={letter.cx}
              originY={letter.cy}
              // Mismo movimiento que GSAP: x/y desde el centro del ∞ + scale
              x={translateX}
              y={translateY}
              scale={scale}
            >
              {letter.kind === 'path' ? (
                <Path d={letter.d} fill={VIOLET} />
              ) : (
                <Rect
                  x={letter.x}
                  y={letter.y}
                  width={letter.width}
                  height={letter.height}
                  fill={VIOLET}
                />
              )}
            </AnimatedG>
          );
        })}

        <AnimatedPath
          d={INFINITY_D}
          fill={ROSE}
          fillOpacity={fillOpacity}
          stroke={ROSE}
          strokeWidth={2}
          strokeOpacity={strokeOpacity}
          strokeDasharray={`${INFINITY_LENGTH} ${INFINITY_LENGTH}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    aspectRatio: (VIEW_W + VIEW_PAD_X * 2) / (VIEW_H + VIEW_PAD_Y * 2),
    overflow: 'visible',
    width: '85%',
  },
});
