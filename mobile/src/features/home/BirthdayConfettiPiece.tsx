import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

const COLORS = ['#FFCF5C', '#FF9C9C', '#7CF2B5', '#8A72F0', '#FFFFFF', '#FF7AB6'];

type BirthdayConfettiPieceProps = {
  delay: number;
  /** Horizontal spawn (px from left of overlay). */
  originX: number;
  /** Vertical spawn (px from top of overlay). */
  originY?: number;
};

/** One confetti chip — falls behind the sheet with a longer, slower arc. */
export function BirthdayConfettiPiece({
  delay,
  originX,
  originY = 80,
}: BirthdayConfettiPieceProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const seed = useMemo(
    () => ({
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      driftX: (Math.random() - 0.5) * 300,
      driftY: 160 + Math.random() * 320,
      size: 5 + Math.random() * 6,
      rounded: Math.random() > 0.45,
      spin: 320 + Math.random() * 520,
      duration: 2000 + Math.random() * 1200,
    }),
    []
  );

  useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: seed.duration,
      delay,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [delay, progress, seed.duration]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, seed.driftY],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, seed.driftX],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.06, 0.75, 1],
    outputRange: [0, 1, 1, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.1, 1],
    outputRange: [0.35, 1.1, 0.8],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${seed.spin}deg`],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.piece,
        {
          left: originX,
          top: originY,
          width: seed.size,
          height: seed.size * (seed.rounded ? 1 : 1.4),
          backgroundColor: seed.color,
          borderRadius: seed.rounded ? seed.size / 2 : 2,
          opacity,
          transform: [{ translateX }, { translateY }, { rotate }, { scale }],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
  },
});
