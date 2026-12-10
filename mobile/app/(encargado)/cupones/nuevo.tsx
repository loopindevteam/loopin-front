// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-03, C-10, D-07, D-10).
import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import {
  benefitFormReducer,
  buildCodPromDescFromState,
  cuponPuntosFormSchema,
  cuponVigenciaFormSchema,
  initialBenefitFormState,
  isProductoTipoCumpleanos,
  type EncargadoProducto,
} from '@loopin/api-contracts';
import {
  AppIcon,
  AppText,
  Badge,
  Button,
  Card,
  DateField,
  Inline,
  PlanLimitNotice,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  type AppIconName,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { CuponBenefitSection } from '@/features/coupons/CuponBenefitSection';
import { HomeProductCard, PRODUCT_CARD_WIDTH } from '@/features/home/HomeCards';
import { useCreateCuponPromocion, useCreateCuponPuntos } from '@/hooks/encargado/useCupones';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { useProductos } from '@/hooks/encargado/useProductos';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, radius, spacing } from '@/theme/tokens';
import { buildCodPromNom } from '@/utils/cuponPromoNom';
import { normalizeImageUrl } from '@/utils/imageUrl';
import { isoDateLocalPlusDays, tomorrowLocal } from '@/utils/isoDate';
import { resolvePlanLimitMutationMessage } from '@/utils/planLimitError';

/** Wizard: tipo → (promo: producto → datos) | (puntos: datos). */
type Step = 'tipo' | 'promo-producto' | 'promo-datos' | 'puntos';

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

function useStepBack(onBack: () => void) {
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });
      return () => sub.remove();
    }, [onBack])
  );
}

export default function NuevoCuponScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [step, setStep] = useState<Step>('tipo');
  const [producto, setProducto] = useState<EncargadoProducto | null>(null);

  const exit = useCallback(() => {
    router.back();
  }, [router]);

  const goBack = useCallback(() => {
    if (step === 'promo-datos') {
      setStep('promo-producto');
      return;
    }
    if (step === 'promo-producto' || step === 'puntos') {
      setStep('tipo');
      return;
    }
    exit();
  }, [exit, step]);

  useStepBack(goBack);

  // native-stack no soporta beforeRemove+preventDefault (rompe JS/native).
  // Desactivar swipe solo cuando hay step anterior; header + hardware hacen goBack.
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: step === 'tipo' });
  }, [navigation, step]);

  if (step === 'tipo') {
    return (
      <ElegirTipo
        onBack={goBack}
        onSelectPromo={() => {
          setProducto(null);
          setStep('promo-producto');
        }}
        onSelectPuntos={() => setStep('puntos')}
      />
    );
  }

  if (step === 'promo-producto') {
    return (
      <ElegirProducto
        onBack={goBack}
        onContinue={(selected) => {
          setProducto(selected);
          setStep('promo-datos');
        }}
        selected={producto}
      />
    );
  }

  if (step === 'promo-datos' && producto) {
    return (
      <NuevoCuponPromocionDatos
        onBack={goBack}
        onDone={exit}
        producto={producto}
      />
    );
  }

  if (step === 'promo-datos') {
    return (
      <ElegirProducto
        onBack={goBack}
        onContinue={(selected) => {
          setProducto(selected);
          setStep('promo-datos');
        }}
        selected={null}
      />
    );
  }

  return <NuevoCuponPuntos onBack={goBack} onDone={exit} />;
}

function TipoChoiceCard({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  disabled,
  onPress,
  notice,
}: {
  icon: AppIconName;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  disabled?: boolean;
  onPress: () => void;
  notice?: ReactNode;
}) {
  return (
    <Stack gap="sm">
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.choiceCard,
          disabled ? styles.choiceDisabled : null,
          pressed && !disabled ? styles.choicePressed : null,
        ]}
      >
        <Inline align="center" gap="md" justify="space-between">
          <Inline align="center" gap="md" style={styles.choiceMain}>
            <View style={[styles.choiceIcon, { backgroundColor: iconBg }]}>
              <AppIcon color={iconColor} name={icon} size={22} />
            </View>
            <Stack gap="xs" style={styles.choiceCopy}>
              <AppText variant="bodyMedium">{title}</AppText>
              <AppText muted numberOfLines={2} variant="caption">
                {subtitle}
              </AppText>
            </Stack>
          </Inline>
          <AppIcon color={colors.textMuted} name="chevron-forward" size={18} />
        </Inline>
      </Pressable>
      {notice}
    </Stack>
  );
}

function ElegirTipo({
  onSelectPromo,
  onSelectPuntos,
  onBack,
}: {
  onSelectPromo: () => void;
  onSelectPuntos: () => void;
  onBack: () => void;
}) {
  const tabBarInset = useEncargadoTabBarInset();
  const gatePromocion = usePlanLimitGate('cupones_promocion_activos_max');
  const gatePuntos = usePlanLimitGate('cupones_puntos_activos_max');

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Nuevo cupón" onBack={onBack} />
      <Stack gap="md">
        <AppText muted variant="caption">
          ¿Qué tipo de cupón querés crear?
        </AppText>
        <TipoChoiceCard
          disabled={!gatePromocion.canProceed}
          icon="pricetag"
          iconBg={colors.primarySoft}
          iconColor={colors.primary}
          notice={<PlanLimitNotice gate={gatePromocion} />}
          onPress={onSelectPromo}
          subtitle="Descuento o beneficio ligado a un producto del catálogo."
          title="Cupón de producto"
        />
        <TipoChoiceCard
          disabled={!gatePuntos.canProceed}
          icon="star"
          iconBg={colors.successSoft}
          iconColor={colors.success}
          notice={<PlanLimitNotice gate={gatePuntos} />}
          onPress={onSelectPuntos}
          subtitle="Código público que suma puntos a la tarjeta del cliente."
          title="Cupón de puntos"
        />
      </Stack>
    </Screen>
  );
}

function ElegirProducto({
  selected,
  onContinue,
  onBack,
}: {
  selected: EncargadoProducto | null;
  onContinue: (producto: EncargadoProducto) => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const { data, isLoading } = useProductos();
  const [producto, setProducto] = useState<EncargadoProducto | null>(selected);
  const [error, setError] = useState<string | null>(null);

  const productos = useMemo(
    () => (data?.productos ?? []).filter((item) => !isProductoTipoCumpleanos(item)),
    [data]
  );

  function handleContinue() {
    if (!producto) {
      setError('Elegí un producto.');
      return;
    }
    onContinue(producto);
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Elegí el producto" onBack={onBack} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Paso 2 de 3 · Producto del catálogo
        </AppText>

        {isLoading ? (
          <AppText muted>Cargando productos…</AppText>
        ) : productos.length === 0 ? (
          <Card>
            <Stack gap="sm">
              <AppText>No hay productos disponibles.</AppText>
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
            contentContainerStyle={styles.railContent}
            showsHorizontalScrollIndicator={false}
          >
            {productos.map((item) => {
              const isSelected = producto?.pro_id === item.pro_id;
              return (
                <HomeProductCard
                  key={item.pro_id}
                  credential={null}
                  isOffline={false}
                  onPress={() => {
                    setError(null);
                    setProducto(item);
                  }}
                  product={mapProducto(item)}
                  selected={isSelected}
                  showBranchBadge={false}
                  width={PRODUCT_CARD_WIDTH}
                />
              );
            })}
          </ScrollView>
        )}

        {producto ? (
          <Card>
            <Stack gap="sm">
              <Inline justify="space-between">
                <AppText variant="captionMedium">{producto.pro_nom}</AppText>
                <Badge tone={producto.pro_activo === 0 ? 'neutral' : 'success'}>
                  {producto.pro_activo === 0 ? 'Inactivo' : 'Activo'}
                </Badge>
              </Inline>
              <Inline gap="md">
                <Inline gap="xs">
                  <AppIcon color={colors.primary} name="star" size={14} />
                  <AppText variant="caption">
                    {producto.pro_puntos_canje.toLocaleString('es-AR')} pts
                  </AppText>
                </Inline>
                <Inline gap="xs">
                  <AppIcon color={colors.textMuted} name="cube-outline" size={14} />
                  <AppText muted variant="caption">
                    Stock {producto.pro_cantidad_disp}
                  </AppText>
                </Inline>
              </Inline>
              {producto.pro_tyc ? (
                <AppText muted numberOfLines={3} variant="caption">
                  {producto.pro_tyc}
                </AppText>
              ) : null}
            </Stack>
          </Card>
        ) : null}

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="arrow-forward" onPress={handleContinue}>
          Continuar
        </Button>
      </Stack>
    </Screen>
  );
}

function productHasCustomTerms(tyc?: string | null): boolean {
  const trimmed = tyc?.trim();
  return Boolean(trimmed && trimmed !== 'Sin términos y condiciones');
}

function NuevoCuponPromocionDatos({
  producto,
  onBack,
  onDone,
}: {
  producto: EncargadoProducto;
  onBack: () => void;
  onDone: () => void;
}) {
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const createCupon = useCreateCuponPromocion();
  const [benefitState, dispatchBenefit] = useReducer(benefitFormReducer, initialBenefitFormState);
  const [fechaExpiracion, setFechaExpiracion] = useState('');
  const [usoMax, setUsoMax] = useState('100');
  const [tyc, setTyc] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hasTerms = productHasCustomTerms(producto.pro_tyc);
    dispatchBenefit({ type: 'reset', productHasTerms: hasTerms });
    setFechaExpiracion(isoDateLocalPlusDays(30));
    setUsoMax('100');
    setTyc(hasTerms ? producto.pro_tyc!.trim() : '');
    setError(null);
  }, [producto.pro_id, producto.pro_tyc]);

  const previewDescResult = buildCodPromDescFromState(benefitState);

  async function handleSubmit() {
    setError(null);

    const descResult = buildCodPromDescFromState(benefitState);
    if (!descResult.ok) {
      dispatchBenefit({ type: 'setBenefitError', value: descResult.message });
      return;
    }
    dispatchBenefit({ type: 'setBenefitError', value: null });

    const parsed = cuponVigenciaFormSchema.safeParse({ fechaExpiracion, usoMax });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    try {
      await createCupon.mutateAsync({
        pro_id: producto.pro_id,
        cod_prom_nom: buildCodPromNom(descResult.value, producto.pro_nom),
        cod_prom_publico: producto.pro_nom,
        cod_prom_desc: descResult.value,
        cod_prom_fecha_expiracion: parsed.data.fechaExpiracion,
        cod_prom_uso_max: parsed.data.usoMax,
        cod_prom_tyc: tyc.trim() || 'Sin términos y condiciones',
      });
      onDone();
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'cupon_promocion');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos crear el cupón.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Datos del cupón" onBack={onBack} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Paso 3 de 3 · {producto.pro_nom}
        </AppText>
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
        {previewDescResult.ok ? (
          <AppText muted variant="caption">
            Beneficio: {previewDescResult.value}
          </AppText>
        ) : null}
        <DateField
          label="Fecha de expiración"
          minimumDate={tomorrowLocal()}
          onChange={setFechaExpiracion}
          value={fechaExpiracion}
        />
        <TextField
          keyboardType="numeric"
          label="Usos máximos"
          onChangeText={setUsoMax}
          placeholder="100"
          value={usoMax}
        />
        <TextField
          label="Términos y condiciones"
          multiline
          onChangeText={setTyc}
          placeholder="Válido en local, no acumulable…"
          value={tyc}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="checkmark-circle" loading={createCupon.isPending} onPress={handleSubmit}>
          Crear cupón
        </Button>
      </Stack>
    </Screen>
  );
}

function NuevoCuponPuntos({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const createCupon = useCreateCuponPuntos();
  const [codigoPublico, setCodigoPublico] = useState('');
  const [cantPuntos, setCantPuntos] = useState('');
  const [fechaExpiracion, setFechaExpiracion] = useState('');
  const [usoMax, setUsoMax] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    const parsed = cuponPuntosFormSchema.safeParse({
      codigoPublico,
      cantPuntos,
      fechaExpiracion,
      usoMax,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    try {
      await createCupon.mutateAsync({
        cod_pun_publico: parsed.data.codigoPublico,
        cod_pun_fecha_expiracion: parsed.data.fechaExpiracion,
        cod_pun_uso_max: parsed.data.usoMax,
        cod_pun_cant: parsed.data.cantPuntos,
      });
      onDone();
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'cupon_puntos');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos crear el cupón.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Cupón de puntos" onBack={onBack} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Paso 2 de 2 · Código y vigencia
        </AppText>
        <TextField
          autoCapitalize="characters"
          label="Código público"
          onChangeText={setCodigoPublico}
          placeholder="PUNTOS-VERANO"
          value={codigoPublico}
        />
        <TextField
          keyboardType="numeric"
          label="Puntos que otorga"
          onChangeText={setCantPuntos}
          placeholder="50"
          value={cantPuntos}
        />
        <DateField
          label="Fecha de expiración"
          minimumDate={tomorrowLocal()}
          onChange={setFechaExpiracion}
          value={fechaExpiracion}
        />
        <TextField
          keyboardType="numeric"
          label="Usos máximos"
          onChangeText={setUsoMax}
          placeholder="100"
          value={usoMax}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="checkmark-circle" loading={createCupon.isPending} onPress={handleSubmit}>
          Crear cupón
        </Button>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  choiceCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  choicePressed: {
    opacity: 0.9,
    borderColor: colors.primary,
  },
  choiceDisabled: {
    opacity: 0.5,
  },
  choiceMain: {
    flex: 1,
    minWidth: 0,
  },
  choiceCopy: {
    flex: 1,
    minWidth: 0,
  },
  choiceIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railContent: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
});
