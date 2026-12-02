import type { PropsWithChildren, RefObject } from 'react';
import { useRef } from 'react';
import { useScrollToTop } from '@react-navigation/native';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useClienteTabBarInset } from '@/navigation/ClienteTabBarInset';
import { colors, spacing } from '@/theme/tokens';

type ScreenBase = {
  padded?: boolean;
  /** Optional imperative ref when `scroll` is true. */
  scrollRef?: RefObject<ScrollView | null>;
  /** Defaults to all edges. Use without `top` when a sticky hero owns safe-area padding. */
  edges?: readonly Edge[];
  /**
   * When false, disables iOS automatic content inset (use with custom sticky heroes).
   * @default true
   */
  adjustContentInset?: boolean;
  /** Enable nested horizontal scroll views inside vertical scroll. */
  nestedScrollEnabled?: boolean;
  /** Overrides the cliente tab bar inset (e.g. for the Encargado panel, which has its own tab bar). */
  tabBarInset?: number;
};

type ScreenProps = PropsWithChildren<
  ViewProps &
    ScreenBase & {
      scroll?: false;
    }
>;

type ScrollScreenProps = PropsWithChildren<
  ScrollViewProps &
    ScreenBase & {
      scroll: true;
    }
>;

export function Screen(props: ScreenProps | ScrollScreenProps) {
  const clienteTabBarInset = useClienteTabBarInset();
  const {
    children,
    padded = true,
    edges,
    scrollRef,
    adjustContentInset = true,
    nestedScrollEnabled = false,
    tabBarInset,
    style,
    ...rest
  } = props;
  const resolvedTabBarInset = tabBarInset ?? clienteTabBarInset;
  const safeEdges = edges ?? (['top', 'right', 'bottom', 'left'] as const);
  const internalScrollRef = useRef<ScrollView>(null);
  const resolvedScrollRef = scrollRef ?? internalScrollRef;
  useScrollToTop(resolvedScrollRef);

  if (props.scroll) {
    return (
      <SafeAreaView edges={safeEdges} style={styles.safeArea}>
        <ScrollView
          ref={resolvedScrollRef}
          {...(rest as ScrollViewProps)}
          alwaysBounceVertical
          contentInsetAdjustmentBehavior={adjustContentInset ? 'automatic' : 'never'}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          nestedScrollEnabled={nestedScrollEnabled}
          showsVerticalScrollIndicator
          overScrollMode="always"
          contentContainerStyle={[
            styles.scrollContent,
            padded ? styles.paddedScroll : null,
            resolvedTabBarInset > 0
              ? {
                  paddingBottom:
                    resolvedTabBarInset + (padded ? spacing['2xl'] : 0),
                }
              : null,
            props.contentContainerStyle,
          ]}
          style={[styles.root, style]}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={safeEdges} style={styles.safeArea}>
      <View {...(rest as ViewProps)} style={[styles.root, padded ? styles.padded : null, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    padding: spacing.lg,
  },
  paddedScroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  scrollContent: {
    flexGrow: 1,
  },
});
