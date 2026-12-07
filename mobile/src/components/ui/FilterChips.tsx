import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

export type FilterChipOption<T extends string = string> = {
  id: T;
  label: string;
  icon?: AppIconName;
};

type FilterChipsProps<T extends string> = {
  options: FilterChipOption<T>[];
  selected: T;
  onSelect: (id: T) => void;
};

/** Chips horizontales compactos. Altura acotada para no estirarse en columnas flex. */
export function FilterChips<T extends string>({ options, selected, onSelect }: FilterChipsProps<T>) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        contentContainerStyle={styles.content}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.row}
      >
        {options.map((option) => {
          const isSelected = selected === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(option.id)}
              style={[styles.chip, isSelected ? styles.selected : null]}
            >
              {option.icon ? (
                <AppIcon
                  color={isSelected ? colors.surface : colors.textMuted}
                  name={option.icon}
                  size={13}
                />
              ) : null}
              <AppText style={[styles.chipLabel, isSelected ? styles.selectedLabel : styles.label]}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const CHIP_HEIGHT = 32;

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    flexGrow: 0,
    flexShrink: 0,
  },
  row: {
    flexGrow: 0,
    maxHeight: CHIP_HEIGHT,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: CHIP_HEIGHT,
    paddingRight: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: CHIP_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 14,
  },
  label: {
    color: colors.textMuted,
  },
  selectedLabel: {
    color: colors.surface,
  },
});
