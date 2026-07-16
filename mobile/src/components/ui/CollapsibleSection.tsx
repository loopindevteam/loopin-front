import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import { LayoutAnimation, Platform, Pressable, UIManager } from 'react-native';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Inline } from './Inline';
import { Stack } from './Stack';
import { colors } from '@/theme/tokens';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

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
  const countLabel = typeof count === 'number' ? ` · ${count}` : '';

  function toggle() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCollapsed((value) => !value);
  }

  return (
    <Stack gap="md">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: !collapsed }}
        hitSlop={8}
        onPress={toggle}
      >
        <Inline align="center" justify="space-between" gap="sm">
          <Stack gap="xs" style={{ flex: 1 }}>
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
      {collapsed ? null : children}
    </Stack>
  );
}
