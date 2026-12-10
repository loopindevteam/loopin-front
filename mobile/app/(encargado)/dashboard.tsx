// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08).
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AnimatedCountText,
  AppIcon,
  AppText,
  AsyncSection,
  Card,
  Inline,
  Screen,
  ScreenHeader,
  SkeletonBox,
  Stack,
  type AppIconName,
  EntityAvatar,
} from '@/components/ui';
import { useDashboard } from '@/hooks/encargado/useDashboard';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, radius, spacing } from '@/theme/tokens';

function last30Days() {
  const hasta = new Date();
  const desde = new Date();
  desde.setDate(desde.getDate() - 30);
  const toIso = (d: Date) => d.toISOString().slice(0, 10);
  return { fecha_desde: toIso(desde), fecha_hasta: toIso(hasta) };
}

type TileTone = 'primary' | 'success' | 'warning' | 'danger';

const TILE_TONES: Record<TileTone, { fg: string; bg: string }> = {
  primary: { fg: colors.primary, bg: colors.primarySoft },
  success: { fg: colors.success, bg: colors.successSoft },
  warning: { fg: colors.warning, bg: colors.warningSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
};

function StatTile({
  icon,
  tone,
  label,
  value,
  suffix,
}: {
  icon: AppIconName;
  tone: TileTone;
  label: string;
  value: number;
  suffix?: string;
}) {
  const palette = TILE_TONES[tone];
  return (
    <View style={styles.statTile}>
      <View style={[styles.statIconWrap, { backgroundColor: palette.bg }]}>
        <AppIcon color={palette.fg} name={icon} size={18} />
      </View>
      <AnimatedCountText style={styles.statValue} suffix={suffix} value={value} variant="title" />
      <AppText muted style={styles.statLabel} variant="caption">
        {label}
      </AppText>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  tone,
  onPress,
}: {
  icon: AppIconName;
  label: string;
  tone: 'primary' | 'warning';
  onPress: () => void;
}) {
  const palette = TILE_TONES[tone];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        { backgroundColor: palette.bg, borderColor: palette.fg + '33' },
        pressed ? styles.quickActionPressed : null,
      ]}
    >
      <View style={[styles.quickIconWrap, { backgroundColor: colors.surface }]}>
        <AppIcon color={palette.fg} name={icon} size={20} />
      </View>
      <AppText style={{ color: palette.fg, fontWeight: '700' }} variant="bodyMedium">
        {label}
      </AppText>
    </Pressable>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const range = useMemo(last30Days, []);
  const { data, isLoading, isError } = useDashboard(range);

  const topClientes = data?.topClientes?.top_clientes ?? [];

  return (
    <Screen edges={['left', 'right']} scroll tabBarInset={tabBarInset}>
      <ScreenHeader eyebrow="Últimos 30 días" title="Dashboard" />
      <AsyncSection
        errorMessage={isError ? 'No pudimos cargar el dashboard.' : null}
        isLoading={isLoading && !data}
        skeleton={
          <Stack gap="md">
            <SkeletonBox height={160} />
            <SkeletonBox height={120} />
          </Stack>
        }
      >
        <Stack gap="lg">
          <View style={styles.quickRow}>
            <QuickAction
              icon="cart-outline"
              label="Nueva venta"
              onPress={() => router.push('/(encargado)/ventas/nuevo')}
              tone="primary"
            />
            <QuickAction
              icon="gift-outline"
              label="Nuevo canje"
              onPress={() => router.push('/(encargado)/canjes/nuevo')}
              tone="warning"
            />
          </View>

          <View style={styles.statsGrid}>
            <StatTile
              icon="cash-outline"
              label="Monto generado"
              tone="primary"
              value={data?.montoGenerado?.monto_generado ?? 0}
            />
            <StatTile
              icon="repeat-outline"
              label="Recurrentes"
              tone="success"
              value={data?.montoRecurrentes?.monto_recurrentes ?? 0}
            />
            <StatTile
              icon="trending-up-outline"
              label="Retención"
              suffix="%"
              tone="success"
              value={data?.tasaRetencion?.tasa_retencion ?? 0}
            />
            <StatTile
              icon="swap-horizontal-outline"
              label="Tasa de canje"
              suffix="%"
              tone="warning"
              value={data?.tasaCanje?.tasa_canje ?? 0}
            />
          </View>

          <Card>
            <Stack gap="md">
              <Inline gap="sm">
                <AppIcon color={colors.textMuted} name="trophy-outline" size={16} />
                <AppText variant="captionMedium">Top clientes</AppText>
              </Inline>
              {topClientes.length === 0 ? (
                <AppText muted variant="caption">
                  Todavía no hay datos suficientes.
                </AppText>
              ) : (
                <Stack gap="sm">
                  {topClientes.map((cliente, index) => (
                    <Inline justify="space-between" key={index}>
                      <Inline gap="sm">
                        <EntityAvatar
                          apellido={cliente.cli_ape}
                          name={
                            [cliente.cli_nom, cliente.cli_ape].filter(Boolean).join(' ') || '?'
                          }
                          nombre={cliente.cli_nom}
                          shape="circle"
                          size={32}
                        />
                        <AppText numberOfLines={1} style={{ maxWidth: 160 }}>
                          {cliente.cli_nom} {cliente.cli_ape}
                        </AppText>
                      </Inline>
                      <AppText style={styles.amount} variant="captionMedium">
                        ${cliente.monto_total ?? 0}
                      </AppText>
                    </Inline>
                  ))}
                </Stack>
              )}
            </Stack>
          </Card>
        </Stack>
      </AsyncSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickAction: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  quickActionPressed: {
    opacity: 0.88,
  },
  quickIconWrap: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statTile: {
    minWidth: '46%',
    flexGrow: 1,
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontWeight: '600',
  },
  amount: {
    color: colors.primary,
  },
});
