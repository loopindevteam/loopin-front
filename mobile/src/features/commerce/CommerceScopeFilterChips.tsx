import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { CommerceScopeFilter } from './commerceMapper';

type CommerceScopeFilterChipsProps = {
  selectedScope: CommerceScopeFilter;
  onSelect: (scope: CommerceScopeFilter) => void;
};

const SCOPES: { id: CommerceScopeFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'adhered', label: 'Mis comercios' },
];

/** Puerto del toggle "Todas"/"Mis comercios" de `ExplorarPageClient.tsx` (web) — 2 botones de ancho igual, no chips. */
export function CommerceScopeFilterChips({ selectedScope, onSelect }: CommerceScopeFilterChipsProps) {
  return (
    <View style={styles.row}>
      {SCOPES.map((scope) => {
        const selected = selectedScope === scope.id;
        return (
          <Pressable
            key={scope.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onSelect(scope.id)}
            style={[styles.segment, selected ? styles.segmentSelected : styles.segmentIdle]}
          >
            <AppText style={selected ? styles.labelSelected : styles.labelIdle} variant="captionMedium">
              {scope.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  segmentSelected: {
    backgroundColor: colors.primary,
  },
  segmentIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  labelSelected: {
    color: colors.surface,
  },
  labelIdle: {
    color: colors.text,
  },
});
