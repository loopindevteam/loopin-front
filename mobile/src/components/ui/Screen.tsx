import type { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme/tokens';

type ScreenProps = PropsWithChildren<
  ViewProps & {
    scroll?: false;
    padded?: boolean;
  }
>;

type ScrollScreenProps = PropsWithChildren<
  ScrollViewProps & {
    scroll: true;
    padded?: boolean;
  }
>;

export function Screen(props: ScreenProps | ScrollScreenProps) {
  const { children, padded = true, style, ...rest } = props;

  if (props.scroll) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          {...(rest as ScrollViewProps)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            padded ? styles.padded : null,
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
    <SafeAreaView style={styles.safeArea}>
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
  scrollContent: {
    flexGrow: 1,
  },
});
