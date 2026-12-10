// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, AsyncSection, Card, EmptyState, Inline, ListRowSkeleton, RepeatSkeleton, Screen, ScreenHeader, Stack } from '@/components/ui';
import { useHistorialTarjeta } from '@/hooks/encargado/useHistorialTarjeta';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';

export default function HistorialTarjetaScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tarjetaId = Number(id);
  const { data, isLoading, isError } = useHistorialTarjeta(tarjetaId);

  const items = data?.historial_tarjeta ?? [];

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Historial de puntos" onBack={() => router.back()} />
      <AsyncSection
        isLoading={isLoading && !data}
        isEmpty={items.length === 0}
        errorMessage={isError ? 'No pudimos cargar el historial.' : null}
        skeleton={<RepeatSkeleton count={5} renderItem={(index) => <ListRowSkeleton key={index} />} />}
        empty={<EmptyState title="Sin movimientos" message="Este cliente todavía no tiene movimientos de puntos." />}
      >
        <Stack gap="sm">
          {items.map((item, index) => (
            <Card key={index}>
              <Inline justify="space-between">
                <Stack gap="xs">
                  <AppText variant="captionMedium">{item.tra_tip_nom}</AppText>
                  <AppText muted variant="caption">
                    {formatApiDateFriendly(item.his_tar_fecha_trans)}
                  </AppText>
                </Stack>
                <Stack align="flex-end" gap="xs">
                  <AppText
                    style={{ color: item.his_tar_puntos_trans >= 0 ? colors.success : colors.danger }}
                    variant="captionMedium"
                  >
                    {item.his_tar_puntos_trans >= 0 ? '+' : ''}
                    {item.his_tar_puntos_trans} pts
                  </AppText>
                  <AppText muted variant="caption">
                    Saldo: {item.his_tar_saldo_nuevo}
                  </AppText>
                </Stack>
              </Inline>
            </Card>
          ))}
        </Stack>
      </AsyncSection>
    </Screen>
  );
}
