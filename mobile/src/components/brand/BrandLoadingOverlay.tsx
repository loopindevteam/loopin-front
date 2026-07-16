import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/theme/tokens';
import { AnimatedLoopinLogo } from './AnimatedLoopinLogo';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

type BrandLoadingOverlayProps = {
  /** Pedido externo: arranque o login en curso. */
  visible: boolean;
};

/**
 * Overlay de carga de marca: splash nativo → logo animado.
 * Se mantiene al menos un intro completo aunque auth termine antes.
 */
export function BrandLoadingOverlay({ visible }: BrandLoadingOverlayProps) {
  const [mounted, setMounted] = useState(visible);
  const introCompleteRef = useRef(false);
  const pendingHideRef = useRef(false);
  const splashHiddenRef = useRef(false);

  useEffect(() => {
    if (visible) {
      introCompleteRef.current = false;
      pendingHideRef.current = false;
      setMounted(true);
      return;
    }

    if (introCompleteRef.current) {
      setMounted(false);
    } else {
      pendingHideRef.current = true;
    }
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
            introCompleteRef.current = true;
            if (pendingHideRef.current || !visible) {
              setMounted(false);
            }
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
    maxWidth: 320,
    paddingHorizontal: 40,
    width: '100%',
  },
});
