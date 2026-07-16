import type { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme/tokens';

type ScreenBase = {
  padded?: boolean;
  /** Defaults to all edges. Use without `top` when a sticky hero owns safe-area padding. */
  edges?: readonly Edge[];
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
  const { children, padded = true, edges, style, ...rest } = props;
  const safeEdges = edges ?? (['top', 'right', 'bottom', 'left'] as const);

  if (props.scroll) {
    return (
      <SafeAreaView edges={safeEdges} style={styles.safeArea}>
        <ScrollView
          {...(rest as ScrollViewProps)}
          alwaysBounceVertical
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator
          contentContainerStyle={[
            styles.scrollContent,
            padded ? styles.paddedScroll : null,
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
