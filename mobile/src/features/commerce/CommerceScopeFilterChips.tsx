import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { CommerceScopeFilter } from './commerceMapper';

type CommerceScopeFilterChipsProps = {
  selectedScope: CommerceScopeFilter;
  onSelect: (scope: CommerceScopeFilter) => void;
};

const SCOPES: { id: CommerceScopeFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'adhered', label: 'Adheridos' },
];

export function CommerceScopeFilterChips({
  selectedScope,
  onSelect,
}: CommerceScopeFilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {SCOPES.map((scope) => (
        <FilterChip
          key={scope.id}
          label={scope.label}
          selected={selectedScope === scope.id}
          onPress={() => onSelect(scope.id)}
        />
      ))}
    </ScrollView>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected ? styles.selected : null]}
    >
      <AppText
        variant="captionMedium"
        style={selected ? styles.selectedLabel : styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    color: colors.textMuted,
  },
  selectedLabel: {
    color: colors.surface,
  },
});
