import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/theme/tokens';
import { AnimatedLoopinLogo } from './AnimatedLoopinLogo';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

type BrandLoadingOverlayProps = {
  /** Pedido externo: arranque o login en curso. */
  visible: boolean;
  /** Auth puede navegar cuando el intro terminó. */
  onIntroComplete?: () => void;
};

/**
 * Overlay de carga de marca: splash nativo → logo animado.
 * El padre mantiene `visible` hasta `onIntroComplete` (+ auth listo).
 */
export function BrandLoadingOverlay({ visible, onIntroComplete }: BrandLoadingOverlayProps) {
  const [mounted, setMounted] = useState(visible);
  const splashHiddenRef = useRef(false);
  const notifiedRef = useRef(false);
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;

  useEffect(() => {
    if (visible) {
      notifiedRef.current = false;
      setMounted(true);
      return;
    }
    setMounted(false);
  }, [visible]);

  useEffect(() => {
    if (!mounted || splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    void SplashScreen.hideAsync().catch(() => undefined);
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <View
      accessibilityLabel="Cargando Loopin"
      accessibilityRole="progressbar"
      pointerEvents="auto"
      style={styles.overlay}
    >
      <View style={styles.inner}>
        <AnimatedLoopinLogo
          onIntroComplete={() => {
            if (notifiedRef.current) return;
            notifiedRef.current = true;
            onIntroCompleteRef.current?.();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.surface,
    justifyContent: 'center',
    zIndex: 9999,
  },
  inner: {
    width: '100%',
  },
});
