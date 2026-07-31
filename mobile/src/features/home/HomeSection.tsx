import type { PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import {
  AppText,
  Inline,
  SectionEmptyCard,
  Stack,
  type AppIconName,
} from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

type HomeSectionProps = PropsWithChildren<{
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  /**
   * Wraps children in a horizontal ScrollView (cupones / regalos).
   * Set false when children provide their own FlatList rail (productos).
   */
  horizontalScroll?: boolean;
}>;

export function HomeSection({
  title,
  actionLabel,
  onAction,
  horizontalScroll = true,
  children,
}: HomeSectionProps) {
  return (
    <Stack gap="md">
      <Inline justify="space-between">
        <AppText variant="subtitle">{title}</AppText>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="link" onPress={onAction} hitSlop={8}>
            <AppText variant="captionMedium" style={styles.link}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </Inline>
      {horizontalScroll ? (
        <ScrollView
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.track}
          showsHorizontalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </Stack>
  );
}

type HomeFallbackCardProps = {
  title: string;
  icon: AppIconName;
  onPress: () => void;
};

/** @deprecated Prefer SectionEmptyCard — kept as thin alias for home. */
export function HomeFallbackCard({ title, icon, onPress }: HomeFallbackCardProps) {
  return <SectionEmptyCard title={title} icon={icon} onPress={onPress} />;
}

const styles = StyleSheet.create({
  link: { color: colors.primary },
  track: { gap: spacing.md, paddingRight: spacing.lg },
});
