import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText, Inline } from '@/components/ui';
import { CommerceLogo } from '@/features/commerce/CommerceLogo';
import { useBusinessStatus } from '@/hooks/encargado/useBusinessStatus';
import { useNetworkStatus } from '@/network';
import { colors, gradients, radius, spacing } from '@/theme/tokens';

const PUBLICATION_TONE: Record<string, { fg: string; bg: string }> = {
  published: { fg: '#7CF2B5', bg: 'rgba(124, 242, 181, 0.16)' },
  under_review: { fg: '#FFCF5C', bg: 'rgba(255, 207, 92, 0.16)' },
  rejected: { fg: '#FF9C9C', bg: 'rgba(255, 156, 156, 0.16)' },
  not_published: { fg: '#D9D2F0', bg: 'rgba(255, 255, 255, 0.12)' },
  unknown: { fg: '#D9D2F0', bg: 'rgba(255, 255, 255, 0.12)' },
};

export function EncargadoTopBar() {
  const insets = useSafeAreaInsets();
  const { isOffline } = useNetworkStatus();
  const { sucursal, planName, isSuspended, publicationState, publicationLabel } = useBusinessStatus();
  const publicationTone = PUBLICATION_TONE[publicationState] ?? PUBLICATION_TONE.unknown;
  const businessName = sucursal?.suc_nom ?? 'Mi negocio';

  return (
    <LinearGradient
      colors={gradients.brand.colors}
      end={{ x: 1, y: 1 }}
      locations={gradients.brand.locations}
      start={{ x: 0, y: 0 }}
      style={[styles.root, { paddingTop: insets.top + spacing.sm }]}
    >
      <Inline align="center" gap="md">
        <CommerceLogo imageUrl={sucursal?.suc_url_foto} name={businessName} size={44} />
        <View style={styles.identity}>
          <AppText numberOfLines={1} style={styles.name}>
            {businessName}
          </AppText>
          <Inline gap="xs">
            <View style={[styles.pill, { backgroundColor: publicationTone.bg }]}>
              <View style={[styles.dot, { backgroundColor: publicationTone.fg }]} />
              <AppText style={[styles.pillText, { color: publicationTone.fg }]} variant="caption">
                {publicationLabel}
              </AppText>
            </View>
            {planName ? (
              <View style={styles.pill}>
                <AppIcon color="#D9D2F0" name="sparkles-outline" size={11} />
                <AppText numberOfLines={1} style={[styles.pillText, styles.planText]} variant="caption">
                  {planName}
                </AppText>
              </View>
            ) : null}
          </Inline>
        </View>
        {isOffline || isSuspended ? (
          <View style={styles.alertPill}>
            <AppIcon
              color="#FF9C9C"
              name={isOffline ? 'cloud-offline-outline' : 'alert-circle-outline'}
              size={14}
            />
          </View>
        ) : null}
      </Inline>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  identity: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  name: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: '700',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    maxWidth: 150,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    color: '#D9D2F0',
    flexShrink: 1,
  },
  planText: {
    fontWeight: '600',
  },
  alertPill: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 156, 156, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
