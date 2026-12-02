import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { RubroFilterViewModel } from './commerceMapper';

type RubroFilterChipsProps = {
  rubros: RubroFilterViewModel[];
  selectedRubroId: number | null;
  onSelect: (rubroId: number | null) => void;
};

export function RubroFilterChips({
  rubros,
  selectedRubroId,
  onSelect,
}: RubroFilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <FilterChip
        label="Todos"
        selected={selectedRubroId === null}
        onPress={() => onSelect(null)}
      />
      {rubros.map((rubro) => (
        <FilterChip
          key={rubro.id}
          label={rubro.label}
          selected={selectedRubroId === rubro.id}
          onPress={() => onSelect(rubro.id)}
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
