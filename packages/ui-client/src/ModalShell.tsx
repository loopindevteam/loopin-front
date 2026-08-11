import type { PropsWithChildren } from "react";
import { useMemo, useRef } from "react";
import { Animated, Modal, PanResponder, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@joapozzo/design-tokens";
import { useAnimatedOverlay } from "./useAnimatedOverlay";

// Puerto de mobile/src/components/modals/ModalShell.tsx (loopin-front).
// Web tiene una variante "center" propia (modales Tailwind) pero no una
// bottom-sheet con drag-to-dismiss — este componente cubre ambos
// placements bajo una sola API, que es justamente el punto de portarlo acá.
export type ModalShellSize = "sm" | "md";
export type ModalShellPlacement = "center" | "bottom";

export type ModalShellProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  size?: ModalShellSize;
  placement?: ModalShellPlacement;
  /** Si es false, tocar el backdrop no cierra el modal. */
  closeOnBackdrop?: boolean;
  /** Si es false, deshabilita drag-to-dismiss (ej. mientras carga). Default true en bottom. */
  swipeToDismiss?: boolean;
}>;

const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 0.85;

export function ModalShell({
  visible,
  onClose,
  size = "sm",
  placement = "bottom",
  closeOnBackdrop = true,
  swipeToDismiss = true,
  children,
}: ModalShellProps) {
  const insets = useSafeAreaInsets();
  const { isMounted, isClosing, handleClose, progress } = useAnimatedOverlay(visible, onClose);
  const dragY = useRef(new Animated.Value(0)).current;
  const allowSwipe = placement === "bottom" && swipeToDismiss && closeOnBackdrop && !isClosing;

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
          const shouldDismiss = gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY;
          if (shouldDismiss) {
            Animated.timing(dragY, {
              toValue: 420,
              duration: 180,
              useNativeDriver: true,
            }).start(() => {
              dragY.setValue(0);
              handleClose();
            });
            return;
          }
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        },
      }),
    [allowSwipe, dragY, handleClose]
  );

  const overlayOpacity = progress;
  const panelStyle =
    placement === "bottom"
      ? {
          transform: [
            {
              translateY: Animated.add(
                progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [320, 0],
                }),
                dragY
              ),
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
        pointerEvents={isClosing || !visible ? "none" : "auto"}
        style={[
          styles.backdrop,
          placement === "bottom" ? styles.backdropBottom : styles.backdropCenter,
        ]}
      >
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <Pressable
            accessibilityRole="button"
            style={StyleSheet.absoluteFill}
            onPress={closeOnBackdrop ? handleClose : undefined}
          />
        </Animated.View>

        <Animated.View
          {...(allowSwipe ? panResponder.panHandlers : null)}
          style={[
            styles.panel,
            size === "md" ? styles.panelMd : styles.panelSm,
            placement === "bottom" && styles.panelBottom,
            placement === "bottom" && {
              paddingBottom: Math.max(insets.bottom, spacing.lg),
            },
            panelStyle,
          ]}
        >
          {placement === "bottom" ? <View style={styles.handle} /> : null}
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
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  backdropBottom: {
    justifyContent: "flex-end",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    gap: spacing.md,
    maxHeight: "85%",
    padding: spacing.lg,
    width: "100%",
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
    maxWidth: "100%",
    paddingTop: spacing.xl,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    height: 4,
    position: "absolute",
    top: spacing.sm,
    width: 40,
  },
});
