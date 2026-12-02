import type { PropsWithChildren, ReactNode } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/theme/tokens';
import { spring } from '@/theme/motion';
import { useAnimatedOverlay } from '@/hooks/useAnimatedOverlay';

export type ModalShellSize = 'sm' | 'md';
export type ModalShellPlacement = 'center' | 'bottom' | 'top';

type ModalShellProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  size?: ModalShellSize;
  placement?: ModalShellPlacement;
  /** When false, tapping backdrop does not close */
  closeOnBackdrop?: boolean;
  /** When false, drag-to-dismiss is disabled (e.g. while loading). Default true for bottom. */
  swipeToDismiss?: boolean;
  /** When true, the panel has no background/padding of its own — the caller draws it (e.g. a gradient). */
  transparentPanel?: boolean;
  /** Rendered above the dim overlay and behind the panel (e.g. birthday confetti). */
  underlay?: ReactNode;
}>;

const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 0.85;
const OFFSCREEN_Y = Dimensions.get('window').height;

export function ModalShell({
  visible,
  onClose,
  size = 'sm',
  placement = 'bottom',
  closeOnBackdrop = true,
  swipeToDismiss = true,
  transparentPanel = false,
  underlay,
  children,
}: ModalShellProps) {
  const insets = useSafeAreaInsets();
  const { isMounted, isClosing, handleClose, progress } = useAnimatedOverlay(visible, onClose);
  const dragY = useRef(new Animated.Value(0)).current;
  const allowSwipe = placement === 'bottom' && swipeToDismiss && closeOnBackdrop && !isClosing;

  useEffect(() => {
    if (!isMounted) dragY.setValue(0);
  }, [dragY, isMounted]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          allowSwipe && gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_, gesture) => {
          if (!allowSwipe) return;
          dragY.setValue(Math.max(0, gesture.dy));
        },
        onPanResponderRelease: (_, gesture) => {
          if (!allowSwipe) return;
          const shouldDismiss =
            gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY;
          if (shouldDismiss) {
            // Keep dragY where the finger left it. Resetting it before close
            // snaps the sheet back up and then slides it down again.
            handleClose();
            return;
          }
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            friction: spring.friction,
            tension: spring.tension,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            friction: spring.friction,
            tension: spring.tension,
          }).start();
        },
      }),
    [allowSwipe, dragY, handleClose]
  );

  const overlayOpacity = progress;
  const panelStyle =
    placement === 'bottom'
      ? {
          transform: [
            {
              translateY: Animated.add(
                progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [OFFSCREEN_Y, 0],
                }),
                dragY
              ),
            },
          ],
        }
      : placement === 'top'
        ? {
            opacity: progress,
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-OFFSCREEN_Y, 0],
                }),
              },
            ],
          }
        : {
            opacity: progress,
            transform: [
              {
                scale: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.92, 1],
                }),
              },
            ],
          };

  if (!isMounted) return null;

  return (
    <Modal animationType="none" transparent visible={isMounted} onRequestClose={handleClose}>
      <View
        pointerEvents={isClosing || !visible ? 'none' : 'auto'}
        style={[
          styles.backdrop,
          placement === 'bottom'
            ? styles.backdropBottom
            : placement === 'top'
              ? styles.backdropTop
              : styles.backdropCenter,
        ]}
      >
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <Pressable
            accessibilityRole="button"
            style={StyleSheet.absoluteFill}
            onPress={closeOnBackdrop ? handleClose : undefined}
          />
        </Animated.View>

        {underlay ? (
          <View pointerEvents="none" style={styles.underlay}>
            {underlay}
          </View>
        ) : null}

        <Animated.View
          {...(allowSwipe ? panResponder.panHandlers : null)}
          style={[
            styles.panel,
            transparentPanel && styles.panelTransparent,
            size === 'md' ? styles.panelMd : styles.panelSm,
            placement === 'bottom' && styles.panelBottom,
            placement === 'bottom' && {
              paddingBottom: Math.max(insets.bottom, spacing.lg),
            },
            placement === 'top' && styles.panelTop,
            // Transparent top sheets (birthday) must flush to y=0; safe-area lives inside the caller.
            placement === 'top' && !transparentPanel && { paddingTop: insets.top + spacing.lg },
            panelStyle,
          ]}
        >
          {placement === 'bottom' ? <View style={styles.handle} /> : null}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  backdropCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  backdropBottom: {
    justifyContent: 'flex-end',
  },
  backdropTop: {
    justifyContent: 'flex-start',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  underlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    gap: spacing.md,
    maxHeight: '85%',
    padding: spacing.lg,
    width: '100%',
    zIndex: 2,
  },
  panelSm: {
    maxWidth: 360,
  },
  panelMd: {
    maxWidth: 420,
  },
  panelBottom: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxWidth: '100%',
    paddingTop: spacing.xl,
  },
  panelTop: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxWidth: '100%',
  },
  panelTransparent: {
    backgroundColor: 'transparent',
    padding: 0,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    height: 4,
    position: 'absolute',
    top: spacing.sm,
    width: 40,
  },
});
