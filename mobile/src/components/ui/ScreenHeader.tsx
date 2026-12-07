import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme/tokens';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Inline } from './Inline';
import { Stack } from './Stack';

type ScreenHeaderProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  showBack?: boolean;
  onBack?: () => void;
  /** Solid background when used as a sticky header above scrolling content. */
  sticky?: boolean;
};

export function ScreenHeader({
  title,
  eyebrow,
  description,
  showBack = false,
  onBack,
  sticky = false,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.root, sticky ? styles.sticky : null]}>
      <Stack gap="xs">
        {eyebrow ? (
          <AppText variant="captionMedium" muted style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <Inline gap="sm" align="center">
          {showBack ? (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onBack} style={styles.backButton}>
              <AppIcon color={colors.text} name="arrow-back" size={22} />
            </Pressable>
          ) : null}
          <AppText style={styles.title} variant="title">
            {title}
          </AppText>
        </Inline>
        {description ? <AppText muted>{description}</AppText> : null}
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexShrink: 0,
    marginBottom: spacing.lg,
  },
  sticky: {
    backgroundColor: colors.background,
    marginHorizontal: -spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    zIndex: 2,
  },
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  backButton: {
    padding: 2,
  },
  title: {
    flexShrink: 1,
  },
});