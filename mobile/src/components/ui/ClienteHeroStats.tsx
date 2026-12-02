import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AnimatedCountText } from './AnimatedCountText';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

type HeroStat = {
  icon: AppIconName;
  label: string;
  /** Prefer number for animated count; string for static labels. */
  value: number | string;
  valuePrefix?: string;
  valueSuffix?: string;
};

/** Compact glass tiles — neutral on default and commerce-colored heroes. */
export function ClienteHeroStats({ items }: { items: HeroStat[] }) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.label} style={styles.stat}>
          <AppIcon color="rgba(255,255,255,0.85)" name={item.icon} size={14} />
          {typeof item.value === 'number' ? (
            <AnimatedCountText
              value={item.value}
              prefix={item.valuePrefix}
              suffix={item.valueSuffix}
              variant="captionMedium"
              style={styles.value}
            />
          ) : (
            <AppText variant="captionMedium" numberOfLines={1} style={styles.value}>
              {item.value}
            </AppText>
          )}
          <AppText variant="caption" numberOfLines={1} style={styles.label}>
            {item.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.xs },
  stat: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.md,
    flex: 1,
    gap: 2,
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  value: { color: colors.surface },
  label: { color: 'rgba(255,255,255,0.75)' },
});
