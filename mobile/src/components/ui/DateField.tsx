import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import {
  formatIsoDateDisplay,
  parseIsoDateLocal,
  toIsoDateLocal,
} from '@/utils/isoDate';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type DateFieldProps = {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
  error?: string | null;
  placeholder?: string;
  /** Fecha mínima seleccionable (default: mañana para vigencia). */
  minimumDate?: Date;
};

export function DateField({
  label,
  value,
  onChange,
  error,
  placeholder = 'Elegí una fecha',
  minimumDate,
}: DateFieldProps) {
  const [showPicker, setShowPicker] = useState(false);
  const display = formatIsoDateDisplay(value);
  const pickerDate = parseIsoDateLocal(value);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'dismissed' || !selected) return;
    onChange(toIsoDateLocal(selected));
    if (Platform.OS === 'ios') {
      setShowPicker(false);
    }
  }

  return (
    <View style={styles.root}>
      <AppText muted variant="caption">
        {label}
      </AppText>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={() => setShowPicker(true)}
        style={[styles.input, error ? styles.inputError : null]}
      >
        <AppIcon color={colors.textMuted} name="calendar-outline" size={20} />
        <AppText style={display ? styles.value : styles.placeholder} variant="body">
          {display || placeholder}
        </AppText>
      </Pressable>
      {error ? (
        <AppText accessibilityRole="alert" style={styles.error} variant="caption">
          {error}
        </AppText>
      ) : null}
      {showPicker ? (
        <DateTimePicker
          display="default"
          minimumDate={minimumDate}
          mode="date"
          onChange={handleChange}
          value={pickerDate}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  input: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  inputError: {
    borderColor: colors.danger,
  },
  value: {
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  error: {
    color: colors.danger,
  },
});
