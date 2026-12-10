// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { Pressable, StyleSheet, View } from 'react-native';
import type { ClienteCompraSearchResult } from '@loopin/api-contracts';
import {
  AppIcon,
  AppText,
  EntityAvatar,
  Inline,
  Stack,
  TextField,
} from '@/components/ui';
import {
  useClienteCompraSearch,
  type ClienteCompraSearchMode,
} from '@/hooks/encargado/useClienteCompraSearch';
import { colors, radius, spacing } from '@/theme/tokens';

export type ClienteCompraSelectMeta = {
  /** DNI completo tipeado (solo disponible si la búsqueda fue por DNI). */
  dniForAlta: string | null;
};

type ClienteCompraSearchFieldProps = {
  selected: ClienteCompraSearchResult | null;
  onSelect: (
    cliente: ClienteCompraSearchResult | null,
    meta?: ClienteCompraSelectMeta,
  ) => void;
  /** `dni` = solo DNI (canje). `auto` = nombre o DNI (venta). */
  mode?: ClienteCompraSearchMode;
};

export function ClienteCompraSearchField({
  selected,
  onSelect,
  mode = 'auto',
}: ClienteCompraSearchFieldProps) {
  const {
    query,
    setQuery,
    results,
    dniForAlta,
    isSearching,
    searchError,
    hasSearched,
    isQueryReady,
  } = useClienteCompraSearch({ mode });

  function handleQueryChange(value: string) {
    setQuery(value);
    if (selected) {
      onSelect(null, { dniForAlta: null });
    }
  }

  function handlePick(result: ClienteCompraSearchResult) {
    if (selected?.cli_id === result.cli_id) {
      onSelect(null, { dniForAlta: null });
      return;
    }
    onSelect(result, { dniForAlta });
  }

  const trimmed = query.trim();
  const showDniHint =
    mode === 'dni' && trimmed.length > 0 && !/^\d{7,8}$/.test(trimmed);
  const showNameHint =
    mode === 'auto' &&
    trimmed.length > 0 &&
    !/^\d+$/.test(trimmed) &&
    trimmed.length < 3;
  const showEmpty =
    !isSearching && !searchError && hasSearched && isQueryReady && results.length === 0;

  return (
    <View>
      <TextField
        keyboardType={mode === 'dni' ? 'number-pad' : 'default'}
        label="Cliente"
        leftAccessory={
          <AppIcon
            color={colors.textMuted}
            name={mode === 'dni' ? 'card-outline' : 'person-outline'}
            size={20}
          />
        }
        onChangeText={handleQueryChange}
        placeholder={mode === 'dni' ? 'DNI del cliente' : 'Nombre, apellido o DNI'}
        value={query}
      />
      {isSearching ? (
        <AppText muted style={styles.hint} variant="caption">
          Buscando…
        </AppText>
      ) : null}
      {showDniHint ? (
        <AppText muted style={styles.hint} variant="caption">
          Ingresá un DNI de 7 u 8 dígitos.
        </AppText>
      ) : null}
      {showNameHint ? (
        <AppText muted style={styles.hint} variant="caption">
          Escribí al menos 3 letras para buscar por nombre.
        </AppText>
      ) : null}
      {searchError ? (
        <AppText style={[styles.hint, { color: colors.danger }]} variant="caption">
          {searchError}
        </AppText>
      ) : null}
      {showEmpty ? (
        <AppText muted style={styles.hint} variant="caption">
          {mode === 'dni' || /^\d+$/.test(trimmed)
            ? 'No hay un cliente Loopin con ese DNI.'
            : 'No encontramos clientes con ese nombre en esta sucursal.'}
        </AppText>
      ) : null}
      {results.length > 0 ? (
        <View style={styles.results}>
          {results.map((result) => {
            const name = `${result.cli_nom} ${result.cli_ape}`.trim();
            const isSelected = selected?.cli_id === result.cli_id;
            return (
              <Pressable
                key={result.cli_id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => handlePick(result)}
                style={[styles.resultRow, isSelected ? styles.resultRowSelected : null]}
              >
                <Inline align="center" gap="md" style={styles.resultMain}>
                  <EntityAvatar
                    apellido={result.cli_ape}
                    name={name}
                    nombre={result.cli_nom}
                    shape="circle"
                    size={36}
                  />
                  <Stack gap="xs" style={styles.resultCopy}>
                    <AppText numberOfLines={1} variant="bodyMedium">
                      {name}
                    </AppText>
                    <AppText muted variant="caption">
                      DNI ···{result.dni_ultimos_3}
                    </AppText>
                  </Stack>
                  {isSelected ? (
                    <AppIcon color={colors.primary} name="checkmark-circle" size={22} />
                  ) : (
                    <AppIcon color={colors.textMuted} name="ellipse-outline" size={22} />
                  )}
                </Inline>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {selected && results.every((r) => r.cli_id !== selected.cli_id) ? (
        <AppText muted style={styles.hint} variant="caption">
          Seleccionado: {`${selected.cli_nom} ${selected.cli_ape}`.trim()} · DNI ···
          {selected.dni_ultimos_3}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginTop: 4,
  },
  results: {
    marginTop: 8,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  resultRow: {
    padding: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  resultRowSelected: {
    backgroundColor: colors.primarySoft,
  },
  resultMain: {
    flex: 1,
    minWidth: 0,
  },
  resultCopy: {
    flex: 1,
    minWidth: 0,
  },
});
