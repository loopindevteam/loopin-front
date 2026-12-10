// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-07, C-08).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { COMPRA_ESTADO } from '@loopin/api-contracts';
import { useOverlay } from '@/context/OverlayContext';
import {
  AppIcon,
  AppText,
  AsyncSection,
  Badge,
  Button,
  Card,
  EmptyState,
  FabButton,
  FilterChips,
  Inline,
  ListPagination,
  ListRowSkeleton,
  PlanLimitNotice,
  RepeatSkeleton,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  type AppIconName,
} from '@/components/ui';
import { useAnularVenta, useVentas } from '@/hooks/encargado/useVentas';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, spacing } from '@/theme/tokens';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';
import { maskDni } from '@/utils/maskDni';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

type EstadoFilter = 'todas' | 'confirmadas' | 'anuladas';

function formatMonto(value: number) {
  return `$${Number(value).toLocaleString('es-AR')}`;
}

function MetaLine({ icon, text }: { icon: AppIconName; text: string }) {
  return (
    <Inline align="center" gap="xs">
      <AppIcon color={colors.textMuted} name={icon} size={14} />
      <AppText muted numberOfLines={1} style={styles.metaText} variant="caption">
        {text}
      </AppText>
    </Inline>
  );
}

export default function VentasScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const { data, isLoading, isError } = useVentas();
  const anularVenta = useAnularVenta();
  const gate = usePlanLimitGate('compras_mes_max');
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState<EstadoFilter>('todas');

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = normalizeSearchText(search);
    return data.filter((venta) => {
      if (estado === 'confirmadas' && venta.com_estado === COMPRA_ESTADO.ANULADA) return false;
      if (estado === 'anuladas' && venta.com_estado !== COMPRA_ESTADO.ANULADA) return false;
      if (!query) return true;
      return (
        normalizeSearchText(venta.com_nro_ticket).includes(query) ||
        normalizeSearchText(venta.usu_cli_dni).includes(query)
      );
    });
  }, [data, search, estado]);

  const pagination = useClientPagination(filtered, { resetKey: `${estado}|${search}` });

  function handleAnular(comId: number) {
    overlay.confirm({
      title: 'Anular venta',
      message: '¿Confirmás que querés anular esta venta?',
      confirmLabel: 'Anular',
      variant: 'danger',
      onConfirm: async () => {
        await anularVenta.mutateAsync(comId);
      },
    });
  }

  return (
    <View style={styles.root}>
      <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset + 56}>
        <ScreenHeader title="Ventas" />
        <Stack gap="md">
          <PlanLimitNotice gate={gate} />
          <FilterChips
            onSelect={setEstado}
            options={[
              { id: 'todas', label: 'Todas', icon: 'list-outline' },
              { id: 'confirmadas', label: 'Confirmadas', icon: 'checkmark-circle-outline' },
              { id: 'anuladas', label: 'Anuladas', icon: 'close-circle-outline' },
            ]}
            selected={estado}
          />
          <TextField label="Buscar" onChangeText={setSearch} placeholder="Ticket o DNI" value={search} />
          <AsyncSection
            isLoading={isLoading && !data}
            isEmpty={filtered.length === 0}
            errorMessage={isError ? 'No pudimos cargar las ventas.' : null}
            skeleton={<RepeatSkeleton count={4} renderItem={(index) => <ListRowSkeleton key={index} />} />}
            empty={<EmptyState title="Sin ventas" message="Todavía no registraste ninguna venta." />}
          >
            <Stack gap="sm">
              {pagination.pageItems.map((venta) => {
                const isAnulada = venta.com_estado === COMPRA_ESTADO.ANULADA;
                return (
                  <Card key={venta.com_id}>
                    <Stack gap="sm">
                      <Inline align="flex-start" justify="space-between">
                        <AppText
                          numberOfLines={1}
                          style={[styles.amount, isAnulada ? styles.amountMuted : null]}
                        >
                          {formatMonto(venta.com_monto)}
                        </AppText>
                        <Badge tone={isAnulada ? 'danger' : 'success'}>
                          {isAnulada ? 'Anulada' : 'Confirmada'}
                        </Badge>
                      </Inline>

                      <Stack gap="xs">
                        <MetaLine icon="receipt-outline" text={`Ticket ${venta.com_nro_ticket}`} />
                        <MetaLine
                          icon="calendar-outline"
                          text={formatApiDateFriendly(venta.com_fecha_compra)}
                        />
                        <MetaLine icon="id-card-outline" text={`DNI ${maskDni(venta.usu_cli_dni)}`} />
                      </Stack>

                      {!isAnulada ? (
                        <Inline justify="flex-end">
                          <Button
                            icon="close-circle-outline"
                            loading={anularVenta.isPending}
                            onPress={() => handleAnular(venta.com_id)}
                            size="xs"
                            variant="dangerGhost"
                          >
                            Anular
                          </Button>
                        </Inline>
                      ) : null}
                    </Stack>
                  </Card>
                );
              })}
              <ListPagination
                canNext={pagination.canNext}
                canPrev={pagination.canPrev}
                onNext={pagination.nextPage}
                onPrev={pagination.prevPage}
                page={pagination.page}
                totalItems={pagination.totalItems}
                totalPages={pagination.totalPages}
              />
            </Stack>
          </AsyncSection>
        </Stack>
      </Screen>
      <FabButton
        bottomInset={tabBarInset + 16}
        disabled={!gate.canProceed}
        icon="add"
        label="Venta"
        onPress={() => router.push('/(encargado)/ventas/nuevo')}
        showLabel
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  amount: {
    color: colors.text,
    flex: 1,
    flexShrink: 1,
    fontSize: 26,
    fontWeight: '700',
    includeFontPadding: false,
    letterSpacing: -0.4,
    lineHeight: 34,
    marginRight: spacing.sm,
    minWidth: 0,
    paddingTop: 2,
  },
  amountMuted: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  metaText: {
    flexShrink: 1,
  },
});
