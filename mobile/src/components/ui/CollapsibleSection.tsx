import type { PropsWithChildren } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Inline } from './Inline';
import { Stack } from './Stack';
import { colors } from '@/theme/tokens';

const EXPANDED_MAX_HEIGHT = 900;

type CollapsibleSectionProps = PropsWithChildren<{
  title: string;
  count?: number;
  defaultCollapsed?: boolean;
  caption?: string | null;
}>;

export function CollapsibleSection({
  title,
  count,
  defaultCollapsed = false,
  caption,
  children,
}: CollapsibleSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const progress = useRef(new Animated.Value(defaultCollapsed ? 0 : 1)).current;
  const countLabel = typeof count === 'number' ? ` · ${count}` : '';

  useEffect(() => {
    Animated.timing(progress, {
      toValue: collapsed ? 0 : 1,
      duration: 280,
      useNativeDriver: false,
    }).start();
  }, [collapsed, progress]);

  const maxHeight = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, EXPANDED_MAX_HEIGHT],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0, 0.85, 1],
  });

  return (
    <Stack gap="md">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: !collapsed }}
        hitSlop={8}
        onPress={() => setCollapsed((value) => !value)}
      >
        <Inline align="center" justify="space-between" gap="sm">
          <Stack gap="xs" style={styles.titleBlock}>
            <AppText variant="subtitle">
              {title}
              {countLabel}
            </AppText>
            {caption && !collapsed ? (
              <AppText variant="caption" muted>
                {caption}
              </AppText>
            ) : null}
          </Stack>
          <AppIcon
            color={colors.textMuted}
            name={collapsed ? 'chevron-down' : 'chevron-up'}
            size={20}
          />
        </Inline>
      </Pressable>

      <Animated.View style={{ maxHeight, opacity, overflow: 'hidden' }}>
        <Stack gap="md" style={styles.content}>
          {children}
        </Stack>
      </Animated.View>
    </Stack>
  );
}

const styles = StyleSheet.create({
  titleBlock: { flex: 1 },
  content: {
    paddingBottom: 2,
  },
});
