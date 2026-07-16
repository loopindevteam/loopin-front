import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Inline } from './Inline';
import { TextField } from './TextField';

export type SearchableSelectOption = {
  id: string | number;
  label: string;
};

type SearchableSelectProps = {
  label: string;
  options: SearchableSelectOption[];
  value: string | number | null | undefined;
  onChange: (option: SearchableSelectOption) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string | null;
  searchPlaceholder?: string;
  emptyMessage?: string;
};

export function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Elegí una opción',
  disabled = false,
  error,
  searchPlaceholder = 'Buscar…',
  emptyMessage = 'No encontramos resultados.',
}: SearchableSelectProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => options.find((option) => option.id === value) ?? null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, query]);

  function close() {
    setOpen(false);
    setQuery('');
  }

  return (
    <View style={styles.root}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          error ? styles.triggerError : null,
          disabled ? styles.triggerDisabled : null,
          pressed && !disabled ? styles.triggerPressed : null,
        ]}
      >
        <AppText
          numberOfLines={1}
          style={[styles.triggerText, !selected ? styles.placeholder : null]}
        >
          {selected?.label ?? placeholder}
        </AppText>
        <AppIcon color={colors.textMuted} name="chevron-down" size={18} />
      </Pressable>
      {error ? (
        <AppText variant="caption" style={styles.error}>
          {error}
        </AppText>
      ) : null}

      <Modal animationType="slide" transparent visible={open} onRequestClose={close}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            <Inline align="center" justify="space-between" gap="md">
              <AppText variant="subtitle">{label}</AppText>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={close}>
                <AppIcon name="close" size={22} />
              </Pressable>
            </Inline>

            <TextField
              autoFocus
              label="Buscar"
              placeholder={searchPlaceholder}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
            />

            <FlatList
              data={filtered}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              ListEmptyComponent={
                <AppText muted style={styles.empty}>
                  {emptyMessage}
                </AppText>
              }
              renderItem={({ item }) => {
                const isSelected = item.id === value;
                return (
                  <Pressable
                    onPress={() => {
                      onChange(item);
                      close();
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      isSelected ? styles.optionSelected : null,
                      pressed ? styles.optionPressed : null,
                    ]}
                  >
                    <AppText style={isSelected ? styles.optionSelectedText : undefined}>
                      {item.label}
                    </AppText>
                    {isSelected ? (
                      <AppIcon color={colors.primary} name="checkmark" size={18} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.sm,
  },
  trigger: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  triggerError: {
    borderColor: colors.danger,
  },
  triggerDisabled: {
    opacity: 0.5,
  },
  triggerPressed: {
    opacity: 0.85,
  },
  triggerText: {
    color: colors.text,
    flex: 1,
  },
  placeholder: {
    color: colors.textMuted,
  },
  error: {
    color: colors.danger,
  },
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    gap: spacing.md,
    maxHeight: '80%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  list: {
    flexGrow: 0,
  },
  option: {
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
  },
  optionPressed: {
    opacity: 0.85,
  },
  optionSelectedText: {
    color: colors.primary,
  },
  empty: {
    paddingVertical: spacing.xl,
    textAlign: 'center',
  },
});
