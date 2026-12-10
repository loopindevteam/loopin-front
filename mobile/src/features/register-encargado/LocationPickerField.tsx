// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09, D-10).
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, Button, OsmMapPreview, TextField } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type LocationValue = {
  address: string;
  lat: number | null;
  lng: number | null;
};

type LocationPickerFieldProps = {
  value: LocationValue;
  error?: string | null;
  onChange: (next: LocationValue) => void;
};

async function geocodeAddress(query: string, signal: AbortSignal) {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('q', query);

  const response = await fetch(url.toString(), {
    signal,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'LoopinMobile/1.0 (registro-comercio)',
    },
  });

  if (!response.ok) {
    throw new Error(`No pudimos ubicar la dirección (${response.status}).`);
  }

  const data = (await response.json()) as Array<{ lat: string; lon: string; display_name?: string }>;
  const first = data[0];
  if (!first) return null;

  const lat = Number(first.lat);
  const lng = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return {
    lat,
    lng,
    displayName: first.display_name?.trim() || query,
  };
}

export function LocationPickerField({ value, error, onChange }: LocationPickerFieldProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  useEffect(() => {
    setLocateError(null);
  }, [value.address]);

  async function locateOnMap() {
    const query = value.address.trim();
    if (!query) {
      setLocateError('Escribí una dirección para ubicarla en el mapa.');
      return;
    }

    setIsLocating(true);
    setLocateError(null);
    const controller = new AbortController();

    try {
      const result = await geocodeAddress(query, controller.signal);
      if (!result) {
        setLocateError('No encontramos esa dirección. Probá ser más específico.');
        onChange({ ...value, lat: null, lng: null });
        return;
      }

      onChange({
        address: result.displayName,
        lat: result.lat,
        lng: result.lng,
      });
    } catch (error) {
      setLocateError(
        error instanceof Error ? error.message : 'No pudimos ubicar la dirección.'
      );
    } finally {
      setIsLocating(false);
    }
  }

  function clearCoords() {
    onChange({ ...value, lat: null, lng: null });
  }

  return (
    <View style={styles.root}>
      <TextField
        label="Dirección / ubicación"
        placeholder="Calle, número, ciudad"
        value={value.address}
        error={error}
        leftAccessory={<AppIcon color={colors.textMuted} name="location-outline" size={18} />}
        onChangeText={(address) => onChange({ address, lat: null, lng: null })}
      />

      <Button
        variant="secondary"
        disabled={isLocating || !value.address.trim()}
        onPress={() => void locateOnMap()}
      >
        {isLocating ? 'Ubicando…' : 'Ubicar en mapa'}
      </Button>

      {isLocating ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={colors.brand} />
          <AppText muted>Buscando coordenadas…</AppText>
        </View>
      ) : null}

      {locateError ? <AppText style={styles.error}>{locateError}</AppText> : null}

      {typeof value.lat === 'number' && typeof value.lng === 'number' ? (
        <View style={styles.mapBlock}>
          <OsmMapPreview lat={value.lat} lng={value.lng} height={160} />
          <View style={styles.coordsRow}>
            <AppText muted style={styles.coords}>
              {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
            </AppText>
            <Pressable onPress={clearCoords} hitSlop={8}>
              <AppText style={styles.clear}>Quitar ubicación</AppText>
            </Pressable>
          </View>
        </View>
      ) : (
        <AppText muted>
          Opcional: ubicá la sucursal para mostrarla mejor a tus clientes.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.sm,
    width: '100%',
  },
  loadingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  error: {
    color: colors.danger,
  },
  mapBlock: {
    borderRadius: radius.lg,
    gap: spacing.xs,
    overflow: 'hidden',
  },
  coordsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coords: {
    flex: 1,
  },
  clear: {
    color: colors.brand,
  },
});
