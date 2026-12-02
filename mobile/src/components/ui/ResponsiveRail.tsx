import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useResponsiveColumns } from '@/hooks/useResponsiveColumns';
import { spacing } from '@/theme/tokens';

type ResponsiveRailProps = PropsWithChildren<{
  /** Deshabilita la grilla ancha aunque la pantalla sea grande (poco común). */
  disableGrid?: boolean;
}>;

/**
 * Rail horizontal en teléfono, grilla que envuelve desde 768px lógicos.
 * MIGRATION_MATRIX.md fila 8: tablet está confirmado en el alcance del
 * producto y un rail de una sola fila desperdicia el ancho disponible en
 * pantallas grandes. No usar con listas que necesitan virtualización o
 * paginación (FlatList horizontal con onEndReached) — ahí el cambio de
 * `numColumns`/`horizontal` en caliente no es seguro en React Native sin
 * forzar un remount, y tiene que decidirse caso por caso con la pantalla
 * real delante, no acá.
 */
export function ResponsiveRail({ disableGrid = false, children }: ResponsiveRailProps) {
  const { isWideScreen } = useResponsiveColumns();

  if (isWideScreen && !disableGrid) {
    return <View style={styles.grid}>{children}</View>;
  }

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      directionalLockEnabled
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.track}
      showsHorizontalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  track: { gap: spacing.md, paddingRight: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
