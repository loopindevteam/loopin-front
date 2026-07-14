import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Badge, Inline, AppText } from '@/components/ui';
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
      {selected ? (
        <Badge tone="primary">{label}</Badge>
      ) : (
        <Inline>
          <AppText variant="caption" muted>
            {label}
          </AppText>
        </Inline>
      )}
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
    justifyContent: 'center',
    minHeight: 34,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 0,
  },
});
