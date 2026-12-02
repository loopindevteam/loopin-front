import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon } from './AppIcon';

const PRESET_COLORS = [
  '#5B4FE9',
  '#167A56',
  '#BA2744',
  '#7A4D00',
  '#0E7490',
  '#9333EA',
  '#DB2777',
  '#EA580C',
  '#111827',
];

type ColorSwatchPickerProps = {
  value: string | null | undefined;
  onChange: (color: string) => void;
  disabled?: boolean;
};

export function ColorSwatchPicker({ value, onChange, disabled = false }: ColorSwatchPickerProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
      {PRESET_COLORS.map((color) => {
        const selected = value?.toLowerCase() === color.toLowerCase();
        return (
          <Pressable
            key={color}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(color)}
            style={[
              styles.swatch,
              { backgroundColor: color },
              selected ? styles.selected : null,
              disabled ? styles.disabled : null,
            ]}
          >
            {selected ? <AppIcon color={colors.surface} name="checkmark" size={18} /> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  swatch: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: radius.pill,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  disabled: {
    opacity: 0.45,
  },
});
