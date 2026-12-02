import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText, Button, Inline } from '@/components/ui';
import { ModalShell } from '@/components/modals/ModalShell';
import { BirthdayConfettiPiece } from './BirthdayConfettiPiece';
import { FlipCouponTicket } from '@/features/coupons/FlipCouponTicket';
import type { BirthdayCouponViewModel } from '@/features/coupons/birthdayCouponMapper';
import { duration, easing, motionDuration, stagger } from '@/theme/motion';
import { colors, gradients, radius, spacing } from '@/theme/tokens';
import { hapticSuccess } from '@/utils/haptics';

type BirthdayGiftModalProps = {
  visible: boolean;
  onClose: () => void;
  isLoading: boolean;
  isError: boolean;
  coupons: BirthdayCouponViewModel[];
  onRetry: () => void;
};

const CONFETTI_COUNT = 64;
/** Keep mounted long enough for the slower fall animation. */
const CONFETTI_TTL_MS = 3800;

export function BirthdayGiftModal({
  visible,
  onClose,
  isLoading,
  isError,
  coupons,
  onRetry,
}: BirthdayGiftModalProps) {
  const [giftOpened, setGiftOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosingGift, setIsClosingGift] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiBurstId, setConfettiBurstId] = useState(0);

  const bounce = useRef(new Animated.Value(1)).current;
  const giftScale = useRef(new Animated.Value(1)).current;
  const giftOpacity = useRef(new Animated.Value(1)).current;
  const hintOpacity = useRef(new Animated.Value(1)).current;
  const couponsOpacity = useRef(new Animated.Value(0)).current;
  const couponsTranslateY = useRef(new Animated.Value(16)).current;
  const bounceLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const closeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const giftOpenedRef = useRef(false);
  const isBusyRef = useRef(false);

  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  useEffect(() => {
    giftOpenedRef.current = giftOpened;
  }, [giftOpened]);

  useEffect(() => {
    isBusyRef.current = isOpening || isClosingGift;
  }, [isOpening, isClosingGift]);

  const confettiPieces = useMemo(() => {
    if (!showConfetti) return [];
    const originX = screenWidth / 2;
    const originY = Math.max(insets.top + 56, 72);
    return Array.from({ length: CONFETTI_COUNT }, (_, index) => ({
      key: `${confettiBurstId}-${index}`,
      delay: Math.floor(index / 5) * 22,
      originX: originX + (Math.random() - 0.5) * 80,
      originY: originY + (Math.random() - 0.5) * 36,
    }));
  }, [confettiBurstId, insets.top, screenWidth, showConfetti]);

  function resetOpenAnimation() {
    bounceLoopRef.current?.stop();
    bounceLoopRef.current = null;
    closeAnimRef.current?.stop();
    closeAnimRef.current = null;
    bounce.setValue(1);
    giftScale.setValue(1);
    giftOpacity.setValue(1);
    hintOpacity.setValue(1);
    couponsOpacity.setValue(0);
    couponsTranslateY.setValue(16);
    setGiftOpened(false);
    setIsOpening(false);
    setIsClosingGift(false);
    setShowConfetti(false);
  }

  useEffect(() => {
    if (!visible) {
      resetOpenAnimation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when modal closes
  }, [visible]);

  useEffect(() => {
    if (!showConfetti) return;
    const timer = setTimeout(() => setShowConfetti(false), CONFETTI_TTL_MS);
    return () => clearTimeout(timer);
  }, [showConfetti, confettiBurstId]);

  useEffect(() => {
    if (
      giftOpened ||
      isOpening ||
      isClosingGift ||
      isLoading ||
      isError ||
      coupons.length === 0
    ) {
      bounceLoopRef.current?.stop();
      bounceLoopRef.current = null;
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, {
          toValue: 1.06,
          duration: motionDuration(duration.slow * 2),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bounce, {
          toValue: 1,
          duration: motionDuration(duration.slow * 2),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    bounceLoopRef.current = loop;
    loop.start();
    return () => {
      loop.stop();
      bounceLoopRef.current = null;
    };
  }, [
    bounce,
    giftOpened,
    isOpening,
    isClosingGift,
    isLoading,
    isError,
    coupons.length,
  ]);

  function handleOpenGift() {
    if (isOpening || giftOpened || isClosingGift) return;

    hapticSuccess();
    setIsOpening(true);
    bounceLoopRef.current?.stop();
    bounceLoopRef.current = null;
    bounce.setValue(1);

    Animated.parallel([
      Animated.timing(hintOpacity, {
        toValue: 0,
        duration: motionDuration(duration.fast),
        easing: easing.exit,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(giftScale, {
          toValue: 1.18,
          duration: motionDuration(duration.fast),
          easing: Easing.out(Easing.back(1.4)),
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(giftScale, {
            toValue: 0.15,
            duration: motionDuration(duration.base),
            easing: easing.exit,
            useNativeDriver: true,
          }),
          Animated.timing(giftOpacity, {
            toValue: 0,
            duration: motionDuration(duration.base),
            delay: motionDuration(stagger),
            easing: easing.exit,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start(({ finished }) => {
      if (!finished) return;

      setGiftOpened(true);
      setIsOpening(false);
      setConfettiBurstId((id) => id + 1);
      setShowConfetti(true);

      couponsOpacity.setValue(0);
      couponsTranslateY.setValue(16);
      Animated.parallel([
        Animated.timing(couponsOpacity, {
          toValue: 1,
          duration: motionDuration(duration.slow),
          easing: easing.enter,
          useNativeDriver: true,
        }),
        Animated.timing(couponsTranslateY, {
          toValue: 0,
          duration: motionDuration(duration.slow),
          easing: easing.enter,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }

  function handleRequestClose() {
    if (isBusyRef.current) return;

    // Sin regalo abierto: dismiss directo del sheet.
    if (!giftOpenedRef.current) {
      onClose();
      return;
    }

    setIsClosingGift(true);
    setShowConfetti(false);
    bounceLoopRef.current?.stop();
    bounceLoopRef.current = null;
    bounce.setValue(1);

    const exitCoupons = Animated.parallel([
      Animated.timing(couponsOpacity, {
        toValue: 0,
        duration: motionDuration(duration.base),
        easing: easing.exit,
        useNativeDriver: true,
      }),
      Animated.timing(couponsTranslateY, {
        toValue: 16,
        duration: motionDuration(duration.base),
        easing: easing.exit,
        useNativeDriver: true,
      }),
    ]);

    // Gift vuelve a aparecer (inverso del shrink)
    giftScale.setValue(0.15);
    giftOpacity.setValue(0);
    hintOpacity.setValue(0);

    const revealGift = Animated.parallel([
      Animated.sequence([
        Animated.timing(giftScale, {
          toValue: 1.18,
          duration: motionDuration(duration.base),
          easing: easing.enter,
          useNativeDriver: true,
        }),
        Animated.timing(giftScale, {
          toValue: 1,
          duration: motionDuration(duration.fast),
          easing: easing.standard,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(giftOpacity, {
        toValue: 1,
        duration: motionDuration(duration.base),
        easing: easing.enter,
        useNativeDriver: true,
      }),
    ]);

    const sequence = Animated.sequence([exitCoupons, revealGift]);
    closeAnimRef.current = sequence;

    exitCoupons.start(({ finished }) => {
      if (!finished) return;
      // Cambiar UI al gift mientras sigue la reveal
      setGiftOpened(false);
      revealGift.start(({ finished: giftDone }) => {
        if (!giftDone) return;
        setIsClosingGift(false);
        onClose();
      });
    });
  }

  const message = isLoading
    ? {
        title: 'Verificando regalos...',
        subtitle: 'Revisando si tenés sorpresas de cumpleaños',
      }
    : isError
      ? {
          title: '¡Oops!',
          subtitle: 'No pudimos verificar tus regalos de cumpleaños',
        }
      : coupons.length === 0
        ? {
            title: '¡Aún no tenés regalos!',
            subtitle: 'Los regalos aparecen en tu mes especial',
          }
        : giftOpened
          ? {
              title: '¡Feliz cumpleaños!',
              subtitle: `${coupons.length} regalo${coupons.length > 1 ? 's' : ''} especial${
                coupons.length > 1 ? 'es' : ''
              } para vos`,
            }
          : isOpening
            ? {
                title: '¡Abriendo!',
                subtitle: 'Tu sorpresa está por aparecer…',
              }
            : isClosingGift
              ? {
                  title: '¡Hasta pronto!',
                  subtitle: 'Guardamos tu regalo',
                }
              : {
                  title: '¡Tenés un regalo!',
                  subtitle: 'Tocá el regalo para descubrir tu sorpresa',
                };

  const showingCoupons =
    giftOpened && coupons.length > 0 && !isLoading && !isError;
  const showingGift =
    !giftOpened && coupons.length > 0 && !isLoading && !isError;
  const giftCombinedScale = Animated.multiply(bounce, giftScale);

  const confettiUnderlay = showConfetti ? (
    <View
      pointerEvents="none"
      style={[styles.confettiUnderlay, { height: screenHeight }]}
    >
      {confettiPieces.map((piece) => (
        <BirthdayConfettiPiece
          delay={piece.delay}
          key={piece.key}
          originX={piece.originX}
          originY={piece.originY}
        />
      ))}
    </View>
  ) : null;

  return (
    <ModalShell
      onClose={handleRequestClose}
      placement="top"
      size="md"
      transparentPanel
      underlay={confettiUnderlay}
      visible={visible}
    >
      <LinearGradient
        colors={[...gradients.brand.colors]}
        end={{ x: 1, y: 1 }}
        locations={[...gradients.brand.locations]}
        start={{ x: 0, y: 0 }}
        style={[
          styles.panel,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <Pressable
          accessibilityLabel="Cerrar"
          disabled={isOpening || isClosingGift}
          hitSlop={8}
          onPress={handleRequestClose}
          style={styles.closeButton}
        >
          <AppIcon color={colors.surface} name="close" size={18} />
        </Pressable>

        <View style={styles.header}>
          <AppText style={styles.title}>{message.title}</AppText>
          <AppText style={styles.subtitle}>{message.subtitle}</AppText>
        </View>

        <View style={[styles.body, showingCoupons ? styles.bodyCoupons : null]}>
          {isLoading ? (
            <ActivityIndicator color={colors.surface} size="large" />
          ) : isError ? (
            <View style={styles.centerState}>
              <View style={styles.stateIconWrap}>
                <AppIcon color={colors.surface} name="close" size={26} />
              </View>
              <Button onPress={onRetry} size="sm" variant="secondary">
                Intentar de nuevo
              </Button>
            </View>
          ) : coupons.length === 0 ? (
            <View style={styles.centerState}>
              <View style={styles.stateIconWrap}>
                <AppIcon
                  color="rgba(255,255,255,0.85)"
                  name="calendar-outline"
                  size={26}
                />
              </View>
            </View>
          ) : showingGift ? (
            <Pressable
              accessibilityLabel="Abrir regalo"
              accessibilityState={{ disabled: isOpening || isClosingGift }}
              disabled={isOpening || isClosingGift}
              onPress={handleOpenGift}
              style={styles.centerState}
            >
              <Animated.View
                style={[
                  styles.giftCircle,
                  {
                    opacity: giftOpacity,
                    transform: [{ scale: giftCombinedScale }],
                  },
                ]}
              >
                <AppIcon color={colors.surface} name="gift" size={44} />
              </Animated.View>
              {!isClosingGift ? (
                <Animated.View style={{ opacity: hintOpacity }}>
                  <Inline gap="xs">
                    <AppIcon
                      color="rgba(255,255,255,0.85)"
                      name="sparkles"
                      size={14}
                    />
                    <AppText style={styles.tapHint}>¡Tocá para abrir!</AppText>
                  </Inline>
                </Animated.View>
              ) : null}
            </Pressable>
          ) : (
            <Animated.View
              style={{
                opacity: couponsOpacity,
                transform: [{ translateY: couponsTranslateY }],
                width: '100%',
              }}
            >
              <ScrollView
                contentContainerStyle={styles.couponsRow}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {coupons.map((coupon) => (
                  <FlipCouponTicket
                    branchName={coupon.businessName}
                    code={coupon.code}
                    expiresLabel={coupon.expiresAt ?? 'Sin fecha'}
                    key={coupon.id}
                    terms={coupon.terms}
                    title={coupon.title}
                    usesLabel={String(coupon.remainingUses)}
                    variant="birthday"
                  />
                ))}
              </ScrollView>
            </Animated.View>
          )}
        </View>
      </LinearGradient>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  confettiUnderlay: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
  },
  closeButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 36,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  title: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: '800',
    // AppText defaults to body lineHeight (20); without this, ¡/accents clip on iOS.
    lineHeight: 32,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  body: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 176,
    paddingTop: spacing.sm,
  },
  bodyCoupons: {
    minHeight: 132,
    paddingBottom: spacing.sm,
    paddingTop: spacing.md,
  },
  centerState: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  stateIconWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  giftCircle: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 112,
    justifyContent: 'center',
    marginBottom: spacing.sm,
    width: 112,
  },
  tapHint: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  couponsRow: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
  },
});
