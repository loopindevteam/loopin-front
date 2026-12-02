import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import MapView, { Marker } from 'react-native-maps';
import { AppIcon, AppText, Card, Inline, Stack } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { colors, radius, spacing } from '@/theme/tokens';
import { openCommerceMap } from './openCommerceMap';

type CommerceLocationCardProps = {
  address: string;
  businessName: string;
  phone?: string | null;
  lat?: number | null;
  lng?: number | null;
};

type Coords = { lat: number; lng: number };

const REGION_DELTA = 0.01;

function hasFiniteCoords(lat?: number | null, lng?: number | null): boolean {
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lng === 'number' &&
    Number.isFinite(lng)
  );
}

async function geocodeAddress(query: string, signal: AbortSignal): Promise<Coords | null> {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('q', query);

  const response = await fetch(url.toString(), {
    signal,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'LoopinMobile/1.0 (comercio-mapa)',
    },
  });

  if (!response.ok) throw new Error(`Nominatim ${response.status}`);

  const data = (await response.json()) as Array<{ lat: string; lon: string }>;
  const first = data[0];
  if (!first) return null;

  const nextLat = Number(first.lat);
  const nextLng = Number(first.lon);
  if (!Number.isFinite(nextLat) || !Number.isFinite(nextLng)) return null;
  return { lat: nextLat, lng: nextLng };
}

export function CommerceLocationCard({
  address,
  businessName,
  phone,
  lat,
  lng,
}: CommerceLocationCardProps) {
  const overlay = useOverlay();
  const provided = hasFiniteCoords(lat, lng) ? { lat: lat!, lng: lng! } : null;
  const [coords, setCoords] = useState<Coords | null>(provided);
  const [loading, setLoading] = useState(!provided);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (hasFiniteCoords(lat, lng)) {
      setCoords({ lat: lat!, lng: lng! });
      setLoading(false);
      setFailed(false);
      return;
    }

    const query = address.trim();
    if (!query) {
      setCoords(null);
      setLoading(false);
      setFailed(true);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function run() {
      setLoading(true);
      setFailed(false);
      setCoords(null);
      try {
        // Address only — including business name makes Nominatim return [].
        const result = await geocodeAddress(query, controller.signal);
        if (cancelled) return;
        if (!result) {
          setFailed(true);
          return;
        }
        setCoords(result);
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [address, lat, lng]);

  async function openMap() {
    try {
      await openCommerceMap(businessName, address);
    } catch {
      overlay.result({
        variant: 'error',
        title: 'No pudimos abrir el mapa',
        message: 'Copiá la dirección e intentá nuevamente.',
        primaryLabel: 'Entendido',
      });
    }
  }

  async function callBusiness() {
    if (!phone) return;
    const url = `tel:${phone.replace(/[^+\d]/g, '')}`;
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
  }

  async function copyAddress() {
    await Clipboard.setStringAsync(address);
    overlay.toast({ message: 'Dirección copiada', variant: 'success' });
  }

  const showMap = Boolean(coords) && !loading && !failed;

  return (
    <Card elevated style={styles.card}>
      <Stack gap="md">
        <View style={styles.mapFrame}>
          {loading ? (
            <View style={styles.mapFallback}>
              <ActivityIndicator color={colors.primary} />
              <AppText variant="captionMedium">Cargando mapa…</AppText>
            </View>
          ) : showMap && coords ? (
            <MapView
              accessibilityLabel={`Mapa de ${businessName}`}
              initialRegion={{
                latitude: coords.lat,
                longitude: coords.lng,
                latitudeDelta: REGION_DELTA,
                longitudeDelta: REGION_DELTA,
              }}
              // iOS → Apple Maps (default). Android → Google if key configured; else default.
              provider={undefined}
              pitchEnabled={false}
              rotateEnabled={false}
              scrollEnabled={false}
              style={styles.map}
              toolbarEnabled={false}
              zoomEnabled={false}
            >
              <Marker
                coordinate={{ latitude: coords.lat, longitude: coords.lng }}
                description={address}
                title={businessName}
              />
            </MapView>
          ) : (
            <Pressable accessibilityRole="button" onPress={openMap} style={styles.mapFallback}>
              <AppIcon color={colors.primary} name="map-outline" size={34} />
              <AppText variant="captionMedium">Abrir ubicación</AppText>
            </Pressable>
          )}
        </View>
        <Inline align="center" gap="sm">
          <AppIcon color={colors.primary} name="location" size={20} />
          <Stack gap="xs" style={styles.address}>
            <AppText variant="captionMedium" numberOfLines={3}>
              {address}
            </AppText>
          </Stack>
        </Inline>
        <Inline gap="sm">
          <QuickAction icon="navigate" label="Ir" onPress={openMap} />
          <QuickAction icon="copy-outline" label="Copiar" onPress={copyAddress} />
          {phone ? <QuickAction icon="call" label="Llamar" onPress={callBusiness} /> : null}
        </Inline>
      </Stack>
    </Card>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: 'navigate' | 'copy-outline' | 'call';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.quickAction}
    >
      <AppIcon color={colors.primary} name={icon} size={18} />
      <AppText variant="captionMedium">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  mapFrame: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    height: 190,
    overflow: 'hidden',
  },
  map: { flex: 1 },
  mapFallback: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
    height: 190,
    justifyContent: 'center',
  },
  address: { flex: 1 },
  quickAction: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: spacing.sm,
  },
});
