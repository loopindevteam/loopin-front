import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { WebView } from 'react-native-webview';
import { AppIcon, AppText, Card, Inline, Stack } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { colors, radius, spacing } from '@/theme/tokens';
import { openCommerceMap } from './openCommerceMap';

type CommerceLocationCardProps = {
  address: string;
  businessName: string;
  phone?: string | null;
};

export function CommerceLocationCard({ address, businessName, phone }: CommerceLocationCardProps) {
  const overlay = useOverlay();
  const [mapFailed, setMapFailed] = useState(false);
  const query = encodeURIComponent(`${businessName}, ${address}`);
  const embedUrl = `https://www.google.com/maps?q=${query}&output=embed`;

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

  return (
    <Card elevated style={styles.card}>
      <Stack gap="md">
        <View style={styles.mapFrame}>
          {mapFailed ? (
            <Pressable accessibilityRole="button" onPress={openMap} style={styles.mapFallback}>
              <AppIcon color={colors.primary} name="map-outline" size={34} />
              <AppText variant="captionMedium">Abrir ubicación</AppText>
            </Pressable>
          ) : (
            <WebView
              accessibilityLabel={`Mapa de ${businessName}`}
              javaScriptEnabled
              onError={() => setMapFailed(true)}
              originWhitelist={['https://*']}
              source={{ uri: embedUrl }}
              style={styles.map}
            />
          )}
        </View>
        <Inline align="center" gap="sm">
          <AppIcon color={colors.primary} name="location" size={20} />
          <Stack gap="xs" style={styles.address}>
            <AppText variant="caption" muted>Cómo llegar</AppText>
            <AppText variant="captionMedium" numberOfLines={2}>{address}</AppText>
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

function QuickAction({ icon, label, onPress }: { icon: 'navigate' | 'copy-outline' | 'call'; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.quickAction}>
      <AppIcon color={colors.primary} name={icon} size={18} />
      <AppText variant="captionMedium">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  mapFrame: { backgroundColor: colors.primarySoft, borderRadius: radius.lg, height: 190, overflow: 'hidden' },
  map: { flex: 1 },
  mapFallback: { alignItems: 'center', flex: 1, gap: spacing.sm, justifyContent: 'center' },
  address: { flex: 1 },
  quickAction: { alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: radius.pill, flex: 1, flexDirection: 'row', gap: spacing.xs, justifyContent: 'center', minHeight: 42, paddingHorizontal: spacing.sm },
});
