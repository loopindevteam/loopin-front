import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

type HeroStat = {
  icon: AppIconName;
  label: string;
  value: string;
};

export function ClienteHeroStats({ items }: { items: HeroStat[] }) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.label} style={styles.stat}>
          <AppIcon color="#EEEAFE" name={item.icon} size={18} />
          <AppText variant="subtitle" numberOfLines={1} style={styles.value}>{item.value}</AppText>
          <AppText variant="caption" numberOfLines={1} style={styles.label}>{item.label}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.sm },
  stat: {
    alignItems: 'center',
    backgroundColor: '#6A50E8',
    borderRadius: radius.lg,
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
    padding: spacing.md,
  },
  value: { color: colors.surface },
  label: { color: '#EEEAFE' },
});
