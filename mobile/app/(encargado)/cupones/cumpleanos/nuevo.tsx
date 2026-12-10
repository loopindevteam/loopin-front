// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-03, C-10, C-12, D-10, D-11).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import { isProductoTipoCumpleanos, type EncargadoProducto } from '@loopin/api-contracts';
import {
  AppIcon,
  AppText,
  Button,
  Card,
  Inline,
  PlanLimitNotice,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { HomeProductCard, PRODUCT_CARD_WIDTH } from '@/features/home/HomeCards';
import { useCreateCumpleanosFromTemplate } from '@/hooks/encargado/useCupones';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { useProductos } from '@/hooks/encargado/useProductos';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, spacing } from '@/theme/tokens';
import { normalizeImageUrl } from '@/utils/imageUrl';
import { resolvePlanLimitMutationMessage } from '@/utils/planLimitError';

type Step = 'pick' | 'datos';

function mapProducto(item: EncargadoProducto): ProductListItemViewModel {
  return {
    id: String(item.pro_id),
    name: item.pro_nom.trim(),
    points: item.pro_puntos_canje,
    available: item.pro_cantidad_disp,
    imageUrl: normalizeImageUrl(item.pro_url_foto),
    category: item.cat_tip_nom?.trim() || null,
    type: item.pro_tip_nom?.trim() || null,
    terms: item.pro_tyc?.trim() || null,
    negocioId: item.neg_id,
    sucursalId: item.suc_id,
    branchName: item.suc_nom?.trim() || null,
  };
}

function generateCumpleCode() {
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CUMPLE${randomPart}`.slice(0, 50);
}

export default function NuevoCumpleanosScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const gate = usePlanLimitGate('productos_cumpleanios_max');
  const { data, isLoading } = useProductos();
  const createCumple = useCreateCumpleanosFromTemplate();

  const [step, setStep] = useState<Step>('pick');
  const [template, setTemplate] = useState<EncargadoProducto | null>(null);
  const [codigo, setCodigo] = useState(generateCumpleCode);
  const [usoMax, setUsoMax] = useState('100');
  const [nombre, setNombre] = useState('Regalo de cumpleaños');
  const [descripcion, setDescripcion] = useState('Beneficio de cumpleaños');
  const [tyc, setTyc] = useState('');
  const [error, setError] = useState<string | null>(null);

  const plantillas = useMemo(
    () =>
      (data?.productos ?? []).filter(
        (item) => !isProductoTipoCumpleanos(item) && Boolean(normalizeImageUrl(item.pro_url_foto))
      ),
    [data]
  );

  function handleBack() {
    if (step === 'datos') {
      setStep('pick');
      return;
    }
    router.back();
  }

  async function handleSubmit() {
    setError(null);
    if (!gate.canProceed) {
      setError(gate.reason ?? 'Tu plan no permite configurar cumpleaños.');
      return;
    }
    if (!template) {
      setError('Elegí un producto plantilla.');
      return;
    }

    const code = codigo.trim().toUpperCase();
    if (code.length < 3 || !/^[A-Z0-9-]+$/.test(code)) {
      setError('Código: mayúsculas, números y guion (mín. 3).');
      return;
    }
    const usos = Number(usoMax);
    if (!Number.isFinite(usos) || usos < 1 || usos > 100_000) {
      setError('Usos máximos inválidos.');
      return;
    }
    if (!nombre.trim() || !descripcion.trim()) {
      setError('Nombre y descripción son obligatorios.');
      return;
    }

    try {
      const result = await createCumple.mutateAsync({
        template,
        coupon: {
          cod_prom_publico: code,
          cod_prom_uso_max: usos,
          cod_prom_nom: nombre.trim(),
          cod_prom_desc: descripcion.trim(),
          cod_prom_tyc: tyc.trim() || 'Sin términos y condiciones',
        },
      });
      overlay.toast({ message: result.mensaje, variant: 'success' });
      router.back();
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'producto_cumpleanios');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      if (mutationError instanceof Error) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos crear el cupón de cumpleaños.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Cupón de cumpleaños" onBack={handleBack} />
      <Stack gap="md">
        <PlanLimitNotice gate={gate} />
        {step === 'pick' ? (
          <>
            <AppText muted variant="caption">
              Paso 1 · Elegí un producto con foto como plantilla
            </AppText>
            {isLoading ? (
              <AppText muted>Cargando productos…</AppText>
            ) : plantillas.length === 0 ? (
              <Card>
                <Stack gap="sm">
                  <AppText>Necesitás al menos un producto con foto.</AppText>
                  <Button
                    icon="add"
                    onPress={() => router.push('/(encargado)/productos/nuevo')}
                    size="sm"
                    variant="secondary"
                  >
                    Crear producto
                  </Button>
                </Stack>
              </Card>
            ) : (
              <ScrollView
                horizontal
                contentContainerStyle={styles.rail}
                showsHorizontalScrollIndicator={false}
              >
                {plantillas.map((item) => (
                  <HomeProductCard
                    key={item.pro_id}
                    credential={null}
                    isOffline={false}
                    onPress={() => setTemplate(item)}
                    product={mapProducto(item)}
                    selected={template?.pro_id === item.pro_id}
                    showBranchBadge={false}
                    width={PRODUCT_CARD_WIDTH}
                  />
                ))}
              </ScrollView>
            )}
            {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
            <Button
              disabled={!template}
              icon="arrow-forward"
              onPress={() => {
                setError(null);
                setStep('datos');
              }}
            >
              Continuar
            </Button>
          </>
        ) : (
          <>
            <AppText muted variant="caption">
              Paso 2 · Datos del cupón · Plantilla: {template?.pro_nom}
            </AppText>
            <Card>
              <AppText muted variant="caption">
                La expiración queda fijada automáticamente al 1 de enero del año siguiente.
              </AppText>
            </Card>
            <TextField
              autoCapitalize="characters"
              label="Código público"
              leftAccessory={<AppIcon color={colors.textMuted} name="barcode-outline" size={20} />}
              onChangeText={setCodigo}
              placeholder="CUMPLEABCD"
              rightAccessory={
                <Pressable
                  accessibilityLabel="Generar código"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setCodigo(generateCumpleCode())}
                >
                  <AppIcon color={colors.primary} name="refresh-outline" size={22} />
                </Pressable>
              }
              value={codigo}
            />
            <TextField
              keyboardType="number-pad"
              label="Usos máximos"
              leftAccessory={<AppIcon color={colors.textMuted} name="people-outline" size={20} />}
              onChangeText={setUsoMax}
              placeholder="100"
              value={usoMax}
            />
            <TextField
              label="Nombre del cupón"
              leftAccessory={<AppIcon color={colors.textMuted} name="gift-outline" size={20} />}
              onChangeText={setNombre}
              placeholder="Regalo de cumpleaños"
              value={nombre}
            />
            <TextField
              label="Descripción / beneficio"
              leftAccessory={<AppIcon color={colors.textMuted} name="pricetag-outline" size={20} />}
              onChangeText={setDescripcion}
              placeholder="Beneficio de cumpleaños"
              value={descripcion}
            />
            <TextField
              label="Términos (opcional)"
              multiline
              onChangeText={setTyc}
              placeholder="Válido el mes de cumpleaños…"
              value={tyc}
            />
            {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
            <Inline gap="sm">
              <Button onPress={() => setStep('pick')} size="sm" style={{ flex: 1 }} variant="secondary">
                Atrás
              </Button>
              <Button
                icon="checkmark-circle"
                loading={createCumple.isPending}
                onPress={handleSubmit}
                size="sm"
                style={{ flex: 1 }}
              >
                Crear
              </Button>
            </Inline>
          </>
        )}
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rail: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
});
