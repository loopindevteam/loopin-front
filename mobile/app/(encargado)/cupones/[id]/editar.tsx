// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-10, D-08, D-10).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import {
  benefitFormReducer,
  buildCodPromDescFromState,
  CODIGO_ESTADO,
  editCuponPromocionFormSchema,
  initialBenefitFormState,
  type CodigoPromocional,
} from '@loopin/api-contracts';
import {
  AppIcon,
  AppText,
  Button,
  Card,
  DateField,
  EncargadoCuponTicket,
  Inline,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { CuponBenefitSection } from '@/features/coupons/CuponBenefitSection';
import { canChangeCuponEstado } from '@/features/coupons/cuponEstado';
import { CuponEstadoSheet } from '@/features/coupons/CuponEstadoSheet';
import { useCuponEstadoFlow } from '@/features/coupons/useCuponEstadoFlow';
import {
  useCuponesPromocionales,
  useCumpleEncargado,
  usePatchCuponPromocion,
} from '@/hooks/encargado/useCupones';
import { useProductos } from '@/hooks/encargado/useProductos';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, radius, spacing } from '@/theme/tokens';
import {
  buildCodPromNom,
  resolvePromoProductDisplayName,
  toDateInputValue,
} from '@/utils/cuponPromoNom';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';
import { tomorrowLocal } from '@/utils/isoDate';

function readCapacidad(cupon: CodigoPromocional): number {
  const cantDef = (cupon as { cod_prom_cant_def?: number }).cod_prom_cant_def;
  if (cantDef != null && cantDef > 0) return cantDef;
  return cupon.cod_prom_uso_max;
}

function readUsosCanjeados(cupon: CodigoPromocional): number {
  return Math.max(0, readCapacidad(cupon) - cupon.cod_prom_uso_max);
}

function isCuponCumpleanos(
  cupon: CodigoPromocional,
  cumpleConfig: { cod_prom_id: number; cod_prom_publico: string } | null | undefined,
): boolean {
  if (!cumpleConfig || !cupon.cod_prom_id) return false;
  if (cumpleConfig.cod_prom_id === cupon.cod_prom_id) return true;
  return cumpleConfig.cod_prom_publico.trim().toUpperCase() === cupon.cod_prom_publico.trim().toUpperCase();
}

export default function EditarCuponPromocionScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: promosData } = useCuponesPromocionales();
  const { data: cumpleConfig } = useCumpleEncargado();
  const { data: productosData } = useProductos();
  const patchCupon = usePatchCuponPromocion();
  const estadoFlow = useCuponEstadoFlow();

  const cupon = promosData?.codigos_promocionales.find(
    (item) => String(item.cod_prom_id) === id,
  );

  const productos = productosData?.productos ?? [];

  const productName = useMemo(() => {
    if (!cupon) return '';
    return resolvePromoProductDisplayName({
      cod_prom_nom: cupon.cod_prom_nom,
      cod_prom_desc: cupon.cod_prom_desc,
      pro_nom: cupon.pro_nom,
      pro_url_foto: cupon.pro_url_foto,
      productos,
    });
  }, [cupon, productos]);

  const [benefitState, dispatchBenefit] = useReducer(benefitFormReducer, initialBenefitFormState);
  const [fechaExpiracion, setFechaExpiracion] = useState('');
  const [capacidad, setCapacidad] = useState('');
  const [tyc, setTyc] = useState('');
  const [error, setError] = useState<string | null>(null);

  const previewDescResult = buildCodPromDescFromState(benefitState);
  const previewDesc = previewDescResult.ok ? previewDescResult.value : '—';

  const previewTitle = useMemo(() => {
    if (previewDescResult.ok && productName.trim()) {
      return buildCodPromNom(previewDescResult.value, productName);
    }
    return cupon?.cod_prom_nom ?? '—';
  }, [previewDescResult, productName, cupon?.cod_prom_nom]);

  useEffect(() => {
    if (!cupon) return;
    dispatchBenefit({ type: 'hydrateFromDesc', desc: cupon.cod_prom_desc });
    setFechaExpiracion(toDateInputValue(cupon.cod_prom_fecha_expiracion));
    setCapacidad(String(readCapacidad(cupon)));
    setTyc(cupon.cod_prom_tyc?.trim() ?? '');
    setError(null);
  }, [cupon]);

  async function handleSubmit() {
    if (!cupon?.cod_prom_id) return;
    setError(null);

    const descResult = buildCodPromDescFromState(benefitState);
    if (!descResult.ok) {
      dispatchBenefit({ type: 'setBenefitError', value: descResult.message });
      return;
    }
    dispatchBenefit({ type: 'setBenefitError', value: null });

    const parsed = editCuponPromocionFormSchema.safeParse({
      descripcion: descResult.value,
      fechaExpiracion,
      capacidad,
      tyc,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    if (!productName.trim()) {
      setError('No se pudo resolver el producto vinculado al cupón.');
      return;
    }

    const tycTrimmed = parsed.data.tyc?.trim() ?? '';
    const payload = {
      cod_prom_nom: buildCodPromNom(descResult.value, productName),
      cod_prom_desc: descResult.value,
      cod_prom_tyc: tycTrimmed.length > 0 ? tycTrimmed : null,
      cod_prom_cant_def: parsed.data.capacidad,
      cod_prom_fecha_expiracion: parsed.data.fechaExpiracion,
    };

    try {
      await patchCupon.mutateAsync({ codPromId: cupon.cod_prom_id, data: payload });
      router.back();
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos guardar los cambios.', variant: 'error' });
    }
  }

  if (!cupon) {
    return (
      <Screen edges={['left', 'right']} tabBarInset={tabBarInset}>
        <ScreenHeader showBack title="Cupón" onBack={() => router.back()} />
        <AppText muted>No encontramos este cupón.</AppText>
      </Screen>
    );
  }

  if (isCuponCumpleanos(cupon, cumpleConfig)) {
    return (
      <Screen edges={['left', 'right']} tabBarInset={tabBarInset}>
        <ScreenHeader showBack title="Editar cupón" onBack={() => router.back()} />
        <AppText muted>
          El cupón de cumpleaños se renueva desde su propio flujo, no desde acá.
        </AppText>
      </Screen>
    );
  }

  const isActive = cupon.est_cod_id === CODIGO_ESTADO.ACTIVO;
  const usosCanjeados = readUsosCanjeados(cupon);
  const previewMeta = [
    previewDesc,
    fechaExpiracion
      ? `Vence ${formatApiDateFriendly(fechaExpiracion)}`
      : productName.trim() || null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Editar cupón" onBack={() => router.back()} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Código {cupon.cod_prom_publico}
        </AppText>

        <Card>
          <Inline gap="md">
            <UsageStat
              icon="checkmark-done-outline"
              label="Usos actuales"
              value={String(usosCanjeados)}
            />
            <UsageStat
              icon="ticket-outline"
              label="Restantes"
              value={String(cupon.cod_prom_uso_max)}
            />
          </Inline>
        </Card>

        <Card>
          <Stack gap="sm">
            <Stack gap="xs">
              <Inline align="center" gap="xs">
                <AppIcon color={colors.primary} name="flag-outline" size={16} />
                <AppText muted variant="caption">
                  Estado
                </AppText>
              </Inline>
              <AppText variant="bodyMedium">{cupon.est_cod_nom}</AppText>
            </Stack>
            {cupon.est_cod_id != null &&
            canChangeCuponEstado(cupon.est_cod_id) &&
            cupon.cod_prom_id ? (
              <Button
                icon="settings-outline"
                onPress={() =>
                  estadoFlow.openChangeEstado({
                    codId: cupon.cod_prom_id!,
                    codigoPublico: cupon.cod_prom_publico,
                    estCodId: cupon.est_cod_id!,
                    estCodNom: cupon.est_cod_nom,
                    tipo: 'promocion',
                  })
                }
                size="sm"
                style={styles.estadoButton}
                variant="secondary"
              >
                Cambiar estado
              </Button>
            ) : null}
          </Stack>
        </Card>

        <CuponBenefitSection
          benefitError={benefitState.benefitError}
          onBenefitErrorClear={() => dispatchBenefit({ type: 'setBenefitError', value: null })}
          onBenefitKindChange={(value) => dispatchBenefit({ type: 'setBenefitKind', value })}
          onBundleChoiceChange={(value) => dispatchBenefit({ type: 'setBundleChoice', value })}
          onBundleNx1StrChange={(value) => dispatchBenefit({ type: 'setBundleNx1Str', value })}
          onPercentChoiceChange={(value) => dispatchBenefit({ type: 'setPercentChoice', value })}
          onPercentOtherStrChange={(value) => dispatchBenefit({ type: 'setPercentOtherStr', value })}
          state={benefitState}
        />

        <View style={styles.productRow}>
          <AppIcon color={colors.textMuted} name="pricetag-outline" size={16} />
          <Stack gap="xs" style={styles.productCopy}>
            <AppText variant="captionMedium">{productName || '—'}</AppText>
            <AppText muted variant="caption">
              Producto fijo; no se puede cambiar desde acá.
            </AppText>
          </Stack>
        </View>

        <Stack gap="xs">
          <AppText muted variant="caption">
            Vista ticket
          </AppText>
          <EncargadoCuponTicket
            estadoLabel={cupon.est_cod_nom}
            icon="pricetag-outline"
            isActive={isActive}
            meta={previewMeta}
            title={previewTitle}
          />
        </Stack>

        <TextField
          keyboardType="numeric"
          label="Capacidad total"
          onChangeText={setCapacidad}
          placeholder="100"
          value={capacidad}
        />
        <AppText muted variant="caption">
          Capacidad total del cupón (no los usos restantes). Debe ser mayor a los canjes ya
          realizados.
        </AppText>

        <DateField
          label="Fecha de expiración"
          minimumDate={tomorrowLocal()}
          onChange={setFechaExpiracion}
          value={fechaExpiracion}
        />

        <TextField
          label="Términos y condiciones"
          multiline
          onChangeText={setTyc}
          placeholder="Opcional. Vacío quita los TyC."
          value={tyc}
        />

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="save-outline" loading={patchCupon.isPending} onPress={handleSubmit}>
          Guardar cambios
        </Button>
      </Stack>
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
    </Screen>
  );
}

function UsageStat({
  icon,
  label,
  value,
}: {
  icon: 'checkmark-done-outline' | 'ticket-outline';
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statCell}>
      <Inline align="center" gap="xs">
        <AppIcon color={colors.primary} name={icon} size={16} />
        <AppText muted variant="caption">
          {label}
        </AppText>
      </Inline>
      <AppText variant="bodyMedium">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  statCell: {
    flex: 1,
    gap: 4,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
  },
  productCopy: {
    flex: 1,
    minWidth: 0,
  },
  estadoButton: {
    alignSelf: 'stretch',
  },
});
