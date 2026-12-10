// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-08).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CODIGO_ESTADO } from '@loopin/api-contracts';
import {
  AsyncSection,
  EmptyState,
  EncargadoCuponTicket,
  FabButton,
  FilterChips,
  ListPagination,
  ListRowSkeleton,
  RepeatSkeleton,
  Screen,
  ScreenHeader,
  Stack,
} from '@/components/ui';
import { CumpleanosConfigCard } from '@/features/coupons/CumpleanosConfigCard';
import { CuponEstadoSheet } from '@/features/coupons/CuponEstadoSheet';
import { canChangeCuponEstado } from '@/features/coupons/cuponEstado';
import { useCuponEstadoFlow } from '@/features/coupons/useCuponEstadoFlow';
import {
  useCuponesPromocionales,
  useCuponesPuntos,
  useCumpleEncargado,
} from '@/hooks/encargado/useCupones';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { getCuponPromoBenefit } from '@/utils/cuponPromoBenefit';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';

type TabFilter = 'promocionales' | 'puntos' | 'cumpleanos';
type EstadoFilter = 'todos' | 'activos' | 'pausados';

function isCuponCumpleanos(
  codPromId: number | undefined,
  codPromPublico: string,
  cumpleConfig: { cod_prom_id: number; cod_prom_publico: string } | null | undefined,
): boolean {
  if (!cumpleConfig || !codPromId) return false;
  if (cumpleConfig.cod_prom_id === codPromId) return true;
  return cumpleConfig.cod_prom_publico.trim().toUpperCase() === codPromPublico.trim().toUpperCase();
}

export default function CuponesScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const estadoFlow = useCuponEstadoFlow();
  const [tab, setTab] = useState<TabFilter>('promocionales');
  const [estado, setEstado] = useState<EstadoFilter>('todos');

  const promocionales = useCuponesPromocionales();
  const puntos = useCuponesPuntos();
  const { data: cumpleConfig } = useCumpleEncargado();

  const isCumpleanos = tab === 'cumpleanos';
  const isPromocionales = tab === 'promocionales';
  const query = isPromocionales ? promocionales : puntos;
  const promocionalesItems = promocionales.data?.codigos_promocionales ?? [];
  const puntosItems = puntos.data?.codigos_puntos ?? [];

  const filteredPromos = useMemo(() => {
    return promocionalesItems.filter((cupon) => {
      if (isCuponCumpleanos(cupon.cod_prom_id, cupon.cod_prom_publico, cumpleConfig)) {
        return false;
      }
      const isActive = cupon.est_cod_id === CODIGO_ESTADO.ACTIVO;
      if (estado === 'activos') return isActive;
      if (estado === 'pausados') return !isActive;
      return true;
    });
  }, [promocionalesItems, estado, cumpleConfig]);

  const filteredPuntos = useMemo(() => {
    return puntosItems.filter((cupon) => {
      const isActive = cupon.est_cod_id === CODIGO_ESTADO.ACTIVO;
      if (estado === 'activos') return isActive;
      if (estado === 'pausados') return !isActive;
      return true;
    });
  }, [puntosItems, estado]);

  const promoPagination = useClientPagination(filteredPromos, {
    resetKey: `promo|${estado}`,
  });
  const puntosPagination = useClientPagination(filteredPuntos, {
    resetKey: `pts|${estado}`,
  });

  const items = isPromocionales ? filteredPromos : filteredPuntos;
  const pageItems = isPromocionales ? promoPagination.pageItems : puntosPagination.pageItems;
  const pagination = isPromocionales ? promoPagination : puntosPagination;

  return (
    <View style={styles.root}>
      <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset + 56}>
        <ScreenHeader title="Cupones" />
        <Stack gap="md">
          <FilterChips
            onSelect={setTab}
            options={[
              { id: 'promocionales', label: 'Promocionales', icon: 'pricetag-outline' },
              { id: 'puntos', label: 'Puntos', icon: 'star-outline' },
              { id: 'cumpleanos', label: 'Cumpleaños', icon: 'gift-outline' },
            ]}
            selected={tab}
          />
          {isCumpleanos ? (
            <CumpleanosConfigCard />
          ) : (
            <>
              <FilterChips
                onSelect={setEstado}
                options={[
                  { id: 'todos', label: 'Todos', icon: 'list-outline' },
                  { id: 'activos', label: 'Activos', icon: 'checkmark-circle-outline' },
                  { id: 'pausados', label: 'Pausados', icon: 'pause-circle-outline' },
                ]}
                selected={estado}
              />
              <AsyncSection
                isLoading={query.isLoading && !query.data}
                isEmpty={items.length === 0}
                errorMessage={query.isError ? 'No pudimos cargar los cupones.' : null}
                skeleton={
                  <RepeatSkeleton count={4} renderItem={(index) => <ListRowSkeleton key={index} />} />
                }
                empty={<EmptyState title="Sin cupones" message="Todavía no creaste cupones." />}
              >
                <Stack gap="sm">
                  {isPromocionales
                    ? (pageItems as typeof filteredPromos).map((cupon) => {
                        const isActive = cupon.est_cod_id === CODIGO_ESTADO.ACTIVO;
                        return (
                          <EncargadoCuponTicket
                            actionIcon="settings-outline"
                            actionLabel="Estado"
                            actionLoading={estadoFlow.isPending}
                            estadoLabel={cupon.est_cod_nom}
                            icon="pricetag-outline"
                            isActive={isActive}
                            key={cupon.cod_prom_id}
                            meta={`${getCuponPromoBenefit(cupon)} · Vence ${formatApiDateFriendly(cupon.cod_prom_fecha_expiracion)}`}
                            onAction={
                              cupon.cod_prom_id != null &&
                              cupon.est_cod_id != null &&
                              canChangeCuponEstado(cupon.est_cod_id)
                                ? () =>
                                    estadoFlow.openChangeEstado({
                                      codId: cupon.cod_prom_id!,
                                      codigoPublico: cupon.cod_prom_publico,
                                      estCodId: cupon.est_cod_id!,
                                      estCodNom: cupon.est_cod_nom,
                                      tipo: 'promocion',
                                    })
                                : undefined
                            }
                            onEdit={
                              cupon.cod_prom_id != null
                                ? () =>
                                    router.push(
                                      `/(encargado)/cupones/${cupon.cod_prom_id}/editar` as never,
                                    )
                                : undefined
                            }
                            title={cupon.cod_prom_nom}
                          />
                        );
                      })
                    : (pageItems as typeof filteredPuntos).map((cupon) => {
                        const isActive = cupon.est_cod_id === CODIGO_ESTADO.ACTIVO;
                        return (
                          <EncargadoCuponTicket
                            actionIcon="settings-outline"
                            actionLabel="Estado"
                            actionLoading={estadoFlow.isPending}
                            estadoLabel={cupon.est_cod_nom}
                            icon="star-outline"
                            isActive={isActive}
                            key={cupon.cod_pun_id}
                            meta={`${cupon.cod_pun_cant} pts · Vence ${formatApiDateFriendly(cupon.cod_pun_fecha_expiracion)}`}
                            onAction={
                              cupon.cod_pun_id != null &&
                              cupon.est_cod_id != null &&
                              canChangeCuponEstado(cupon.est_cod_id)
                                ? () =>
                                    estadoFlow.openChangeEstado({
                                      codId: cupon.cod_pun_id!,
                                      codigoPublico: cupon.cod_pun_publico,
                                      estCodId: cupon.est_cod_id!,
                                      estCodNom: cupon.est_cod_nom,
                                      tipo: 'puntos',
                                    })
                                : undefined
                            }
                            title={cupon.cod_pun_publico}
                          />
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
            </>
          )}
        </Stack>
      </Screen>
      {!isCumpleanos ? (
        <FabButton
          bottomInset={tabBarInset + 16}
          icon="add"
          label="Cupón"
          onPress={() => router.push('/(encargado)/cupones/nuevo')}
          showLabel
        />
      ) : null}
      {estadoFlow.target ? (
        <CuponEstadoSheet
          codigoPublico={estadoFlow.target.codigoPublico}
          estadoActualLabel={estadoFlow.target.estCodNom}
          loading={estadoFlow.isPending}
          onClose={estadoFlow.closeSheet}
          onConfirm={estadoFlow.confirmChange}
          onSelectEstado={estadoFlow.setSelectedEstado}
          selectedEstado={estadoFlow.selectedEstado}
          validTargets={estadoFlow.validTargets}
          visible={estadoFlow.sheetOpen}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
