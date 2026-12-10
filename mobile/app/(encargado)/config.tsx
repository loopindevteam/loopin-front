// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-07, C-10, D-05, D-10, D-11).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import {
  createSubscriptionFormSchema,
  sucursalUpdateFormSchema,
  FREE_PLAN_CODE,
  type BillingPlan,
  type PlanLimitCode,
} from '@loopin/api-contracts';
import {
  AppIcon,
  AppText,
  Badge,
  Button,
  Card,
  ColorSwatchPicker,
  FilterChips,
  Inline,
  OsmMapPreview,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  type AppIconName,
  EntityAvatar,
} from '@/components/ui';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { useOverlay } from '@/context/OverlayContext';
import { CommerceLogo } from '@/features/commerce/CommerceLogo';
import { CommercePublicationBanner } from '@/features/commerce/CommercePublicationBanner';
import { useBusinessConfig } from '@/hooks/encargado/useBusinessConfig';
import {
  useCancelSubscription,
  useCreateSubscription,
  useSyncSubscription,
  openCheckout,
} from '@/hooks/encargado/useSubscriptionCheckout';
import { colors, radius, spacing } from '@/theme/tokens';
import {
  formatPlanLimit,
  PLAN_LIMIT_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
} from '@/utils/planLimits';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';

type Tab = 'negocio' | 'perfil' | 'planes';

const LIMIT_CODES = Object.keys(PLAN_LIMIT_LABELS) as PlanLimitCode[];

const LIMIT_ICON: Record<PlanLimitCode, AppIconName> = {
  productos_publicados_max: 'pricetags-outline',
  compras_mes_max: 'cart-outline',
  usuarios_staff_max: 'people-outline',
  cupones_promocion_activos_max: 'ticket-outline',
  productos_cumpleanios_max: 'gift-outline',
  cupones_puntos_activos_max: 'star-outline',
};

const SUBSCRIPTION_TONE: Record<string, 'success' | 'warning' | 'danger' | 'neutral' | 'primary'> = {
  active: 'success',
  pending_checkout: 'warning',
  grace_period: 'warning',
  payment_failed: 'danger',
  paused: 'warning',
  cancelled: 'neutral',
  expired: 'danger',
  error: 'danger',
  none: 'neutral',
};

function frequencyLabel(plan: BillingPlan) {
  const unit =
    plan.pla_frecuencia_tipo === 'months'
      ? plan.pla_frecuencia === 1
        ? 'mes'
        : 'meses'
      : plan.pla_frecuencia_tipo === 'years'
        ? plan.pla_frecuencia === 1
          ? 'año'
          : 'años'
        : 'días';
  return `${plan.pla_frecuencia} ${unit}`;
}

export default function ConfigScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const { tab: initialTab } = useLocalSearchParams<{ tab?: Tab }>();
  const [tab, setTab] = useState<Tab>(
    initialTab === 'planes' || initialTab === 'perfil' ? initialTab : 'negocio'
  );

  return (
    <Screen edges={['left', 'right']} style={styles.screenRoot}>
      <ScreenHeader showBack title="Configuración" onBack={() => router.back()} />
      <FilterChips
        onSelect={setTab}
        options={[
          { id: 'negocio', label: 'Negocio', icon: 'storefront-outline' },
          { id: 'perfil', label: 'Perfil', icon: 'person-outline' },
          { id: 'planes', label: 'Planes', icon: 'sparkles-outline' },
        ]}
        selected={tab}
      />
      <ScrollView
        contentContainerStyle={[styles.scrollBody, { paddingBottom: tabBarInset + spacing['2xl'] }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
        style={styles.scroll}
      >
        {tab === 'negocio' ? <NegocioTab /> : null}
        {tab === 'perfil' ? <PerfilTab /> : null}
        {tab === 'planes' ? <PlanesTab /> : null}
      </ScrollView>
    </Screen>
  );
}

function NegocioTab() {
  const overlay = useOverlay();
  const { sucursal, updateSucursal, isUpdatingSucursal } = useBusinessConfig();
  const [editing, setEditing] = useState(false);
  const [nombre, setNombre] = useState('');
  const [celular, setCelular] = useState('');
  const [color, setColor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sucursal || editing) return;
    setNombre(sucursal.suc_nom ?? '');
    setCelular(sucursal.suc_cel ?? '');
    setColor(sucursal.suc_color ?? null);
  }, [sucursal, editing]);

  function handleCancel() {
    setEditing(false);
    setError(null);
    setNombre(sucursal?.suc_nom ?? '');
    setCelular(sucursal?.suc_cel ?? '');
    setColor(sucursal?.suc_color ?? null);
  }

  async function handleSave() {
    setError(null);
    const parsed = sucursalUpdateFormSchema.safeParse({
      suc_nom: nombre,
      suc_cel: celular,
      suc_color: color ?? undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    try {
      await updateSucursal(parsed.data);
      setEditing(false);
      overlay.toast({ message: 'Actualizamos los datos de tu negocio.', variant: 'success' });
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos guardar los cambios.', variant: 'error' });
    }
  }

  const businessName = sucursal?.suc_nom ?? 'Mi negocio';

  return (
    <Stack gap="md">
      <CommercePublicationBanner />

      <Inline align="center" gap="md">
        <CommerceLogo imageUrl={sucursal?.suc_url_foto} name={businessName} size={64} />
        <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
          <AppText numberOfLines={2} variant="bodyMedium">
            {businessName}
          </AppText>
          {sucursal?.rub_nom ? (
            <AppText muted variant="caption">
              {sucursal.rub_nom}
            </AppText>
          ) : null}
        </Stack>
      </Inline>

      <OsmMapPreview lat={sucursal?.suc_lat} lng={sucursal?.suc_lng} />

      <TextField
        editable={editing}
        label="Nombre del negocio"
        onChangeText={setNombre}
        placeholder="Ej. Pozzo Crunch"
        value={nombre}
      />
      <TextField
        editable={editing}
        keyboardType="phone-pad"
        label="Celular"
        onChangeText={setCelular}
        placeholder="11 2345-6789"
        value={celular}
      />
      <Stack gap="xs">
        <AppText muted variant="caption">
          Color de marca
        </AppText>
        <ColorSwatchPicker disabled={!editing} onChange={setColor} value={color} />
      </Stack>
      {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
      {editing ? (
        <Inline gap="sm">
          <Button onPress={handleCancel} style={{ flex: 1 }} variant="secondary">
            Cancelar
          </Button>
          <Button
            icon="save-outline"
            loading={isUpdatingSucursal}
            onPress={handleSave}
            style={{ flex: 1 }}
          >
            Guardar
          </Button>
        </Inline>
      ) : (
        <Button icon="create-outline" onPress={() => setEditing(true)} variant="secondary">
          Editar negocio
        </Button>
      )}
    </Stack>
  );
}

function PerfilTab() {
  const overlay = useOverlay();
  const { encargado, isLoadingContext, updateProfile, isUpdatingProfile } = useBusinessConfig();
  const { user, signOut } = useMobileAuthSession();
  const [editing, setEditing] = useState(false);
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [celular, setCelular] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editing) return;
    setNombre(encargado?.es_nom ?? '');
    setApellido(encargado?.es_ape ?? '');
    setCelular('');
  }, [encargado, editing]);

  function handleCancel() {
    setEditing(false);
    setError(null);
    setNombre(encargado?.es_nom ?? '');
    setApellido(encargado?.es_ape ?? '');
    setCelular('');
  }

  async function handleSave() {
    setError(null);
    if (!nombre.trim() || !apellido.trim()) {
      setError('Nombre y apellido son obligatorios.');
      return;
    }

    try {
      await updateProfile({
        usu_nombre: nombre.trim(),
        usu_apellido: apellido.trim(),
        ...(celular.trim() ? { usu_cel: celular.trim() } : {}),
      });
      setEditing(false);
      overlay.toast({ message: 'Perfil actualizado.', variant: 'success' });
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos guardar el perfil.', variant: 'error' });
    }
  }

  function handleSignOut() {
    overlay.confirm({
      title: 'Cerrar sesión',
      message: '¿Confirmás que querés cerrar tu sesión?',
      confirmLabel: 'Cerrar sesión',
      variant: 'danger',
      onConfirm: () => signOut(),
    });
  }

  const displayName = [encargado?.es_nom, encargado?.es_ape].filter(Boolean).join(' ') || '?';

  return (
    <Stack gap="md">
      <Inline align="center" gap="md">
        <EntityAvatar
          apellido={encargado?.es_ape}
          name={displayName}
          nombre={encargado?.es_nom}
          shape="circle"
          size={56}
        />
        <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
          <AppText numberOfLines={1} variant="bodyMedium">
            {displayName}
          </AppText>
          <AppText muted numberOfLines={1} variant="caption">
            {user?.email ?? '—'}
          </AppText>
        </Stack>
      </Inline>

      {isLoadingContext ? <AppText muted>Cargando perfil…</AppText> : null}

      <TextField
        editable={editing}
        label="Nombre"
        onChangeText={setNombre}
        placeholder="Joaquín"
        value={nombre}
      />
      <TextField
        editable={editing}
        label="Apellido"
        onChangeText={setApellido}
        placeholder="Pozzo"
        value={apellido}
      />
      <TextField
        editable={editing}
        keyboardType="phone-pad"
        label="Celular"
        onChangeText={setCelular}
        placeholder="11 2345-6789"
        value={celular}
      />
      <TextField editable={false} label="Email" value={user?.email ?? ''} />

      {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}

      {editing ? (
        <Inline gap="sm">
          <Button onPress={handleCancel} style={{ flex: 1 }} variant="secondary">
            Cancelar
          </Button>
          <Button
            icon="save-outline"
            loading={isUpdatingProfile}
            onPress={handleSave}
            style={{ flex: 1 }}
          >
            Guardar
          </Button>
        </Inline>
      ) : (
        <Button icon="create-outline" onPress={() => setEditing(true)} variant="secondary">
          Editar perfil
        </Button>
      )}

      <Button icon="log-out-outline" onPress={handleSignOut} variant="danger">
        Cerrar sesión
      </Button>
    </Stack>
  );
}

function PlanesTab() {
  const overlay = useOverlay();
  const { planes, planName, limitUsage, getLimitStatus, subscription, isSuspended } =
    useBusinessConfig();
  const { user } = useMobileAuthSession();
  const createSubscription = useCreateSubscription();
  const syncSubscription = useSyncSubscription();
  const cancelSubscription = useCancelSubscription();
  const [payerEmail, setPayerEmail] = useState(user?.email ?? '');
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedPlans, setExpandedPlans] = useState<Record<string, boolean>>({});

  function isLimitsExpanded(planId: number, isCurrent: boolean) {
    const key = String(planId);
    if (key in expandedPlans) return expandedPlans[key];
    return isCurrent;
  }

  function toggleLimits(planId: number, isCurrent: boolean) {
    const key = String(planId);
    setExpandedPlans((prev) => {
      const currently = key in prev ? prev[key]! : isCurrent;
      return { ...prev, [key]: !currently };
    });
  }

  async function handleSubscribe(plaCodigo: string) {
    setError(null);
    const parsed = createSubscriptionFormSchema.safeParse({
      pla_codigo: plaCodigo,
      payer_email: payerEmail,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Ingresá un email válido.');
      return;
    }

    try {
      const result = await createSubscription.mutateAsync(parsed.data);
      if (result.suscripcion?.init_point) {
        await openCheckout(result.suscripcion.init_point);
      }
      setPendingPlan(null);
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos iniciar la suscripción.', variant: 'error' });
    }
  }

  function handleCancel() {
    overlay.confirm({
      title: 'Cancelar suscripción',
      message: '¿Confirmás que querés cancelar tu suscripción?',
      confirmLabel: 'Cancelar suscripción',
      variant: 'danger',
      onConfirm: async () => {
        await cancelSubscription.mutateAsync({ reason: null });
      },
    });
  }

  return (
    <Stack gap="lg">
      <Card style={styles.usageCard}>
        <Stack gap="md">
          <Inline justify="space-between">
            <AppText variant="captionMedium">Uso del plan</AppText>
            {isSuspended ? <Badge tone="danger">Suspendido</Badge> : null}
          </Inline>
          <Inline gap="xs" wrap>
            <Badge tone={SUBSCRIPTION_TONE[subscription?.status ?? 'none']}>
              {subscription?.status
                ? SUBSCRIPTION_STATUS_LABELS[subscription.status]
                : 'Sin suscripción'}
            </Badge>
            {planName ? <Badge tone="primary">{planName}</Badge> : null}
          </Inline>

          <Stack gap="sm">
            {limitUsage.map((item) => {
              const status = getLimitStatus(item.limite_codigo);
              const max = item.limite_valor;
              const used = item.uso_actual ?? 0;
              const tone =
                status === 'exceeded' || status === 'at_limit'
                  ? colors.danger
                  : status === 'warning'
                    ? colors.warning
                    : colors.success;
              const bg =
                status === 'exceeded' || status === 'at_limit'
                  ? colors.dangerSoft
                  : status === 'warning'
                    ? colors.warningSoft
                    : colors.successSoft;

              return (
                <Inline key={item.limite_codigo} align="center" gap="sm" justify="space-between">
                  <Inline align="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
                    <View style={[styles.limitIconWrap, { backgroundColor: bg }]}>
                      <AppIcon color={tone} name={LIMIT_ICON[item.limite_codigo]} size={14} />
                    </View>
                    <AppText numberOfLines={2} style={{ flexShrink: 1 }} variant="caption">
                      {PLAN_LIMIT_LABELS[item.limite_codigo]}
                    </AppText>
                  </Inline>
                  <AppText style={{ color: tone, fontWeight: '700' }} variant="caption">
                    {used}/{formatPlanLimit(max)}
                  </AppText>
                </Inline>
              );
            })}
          </Stack>

          <Inline gap="sm">
            {subscription?.status === 'pending_checkout' && subscription.init_point ? (
              <Button onPress={() => openCheckout(subscription.init_point!)} size="xs">
                Checkout
              </Button>
            ) : null}
            <Button
              icon="sync-outline"
              loading={syncSubscription.isPending}
              onPress={() => syncSubscription.mutate()}
              size="xs"
              variant="secondary"
            >
              Sync
            </Button>
            {subscription?.status === 'active' ||
            subscription?.status === 'grace_period' ||
            subscription?.status === 'paused' ? (
              <Button
                icon="close-circle-outline"
                loading={cancelSubscription.isPending}
                onPress={handleCancel}
                size="xs"
                variant="dangerGhost"
              >
                Cancelar
              </Button>
            ) : null}
          </Inline>
        </Stack>
      </Card>

      <Stack gap="lg">
        {planes.map((plan) => {
          const isCurrent = planName === plan.pla_nombre;
          const isFree = plan.pla_codigo === FREE_PLAN_CODE;
          const price =
            typeof plan.pla_precio === 'number'
              ? plan.pla_precio
              : Number(plan.pla_precio);
          const limitsOpen = isLimitsExpanded(plan.pla_id, isCurrent);
          const limitEntries = LIMIT_CODES.map((code) => {
            const value = plan.limites?.[code];
            if (value === undefined) return null;
            return { code, value };
          }).filter(Boolean) as { code: PlanLimitCode; value: number }[];

          return (
            <Card
              key={plan.pla_id}
              style={[styles.planCard, isCurrent ? styles.planCardCurrent : null, isFree ? styles.planCardFree : null]}
            >
              <Stack gap="lg">
                <Inline align="center" justify="space-between">
                  <Inline align="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
                    <View
                      style={[
                        styles.planIconWrap,
                        isCurrent ? styles.planIconCurrent : styles.planIcon,
                      ]}
                    >
                      <AppIcon
                        color={isCurrent ? colors.surface : colors.primary}
                        name={isFree ? 'storefront-outline' : 'sparkles-outline'}
                        size={16}
                      />
                    </View>
                    <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
                      <AppText numberOfLines={2} style={styles.planName}>
                        {plan.pla_nombre}
                      </AppText>
                      {plan.pla_descripcion ? (
                        <AppText muted numberOfLines={3} variant="caption">
                          {plan.pla_descripcion}
                        </AppText>
                      ) : null}
                    </Stack>
                  </Inline>
                  {isCurrent ? <Badge tone="primary">Actual</Badge> : null}
                </Inline>

                <Inline align="flex-end" gap="xs" style={styles.priceRow}>
                  <AppText style={styles.planPrice}>
                    {isFree || price === 0
                      ? 'Gratis'
                      : `$${Number(price).toLocaleString('es-AR')}`}
                  </AppText>
                  {!isFree && price > 0 ? (
                    <AppText muted style={styles.planPriceUnit}>
                      {`/ ${frequencyLabel(plan)}`}
                    </AppText>
                  ) : null}
                </Inline>

                {limitEntries.length > 0 ? (
                  <Stack gap="sm">
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => toggleLimits(plan.pla_id, isCurrent)}
                      style={styles.limitsToggle}
                    >
                      <AppText variant="captionMedium">
                        {limitsOpen ? 'Ocultar límites' : `Ver límites (${limitEntries.length})`}
                      </AppText>
                      <AppIcon
                        color={colors.textMuted}
                        name={limitsOpen ? 'chevron-up' : 'chevron-down'}
                        size={16}
                      />
                    </Pressable>
                    {limitsOpen ? (
                      <Stack gap="sm">
                        {limitEntries.map(({ code, value }) => (
                          <Inline key={code} align="center" gap="sm">
                            <AppIcon color={colors.primary} name={LIMIT_ICON[code]} size={14} />
                            <AppText muted style={{ flex: 1 }} variant="caption">
                              {PLAN_LIMIT_LABELS[code]}
                            </AppText>
                            <AppText variant="captionMedium">{formatPlanLimit(value)}</AppText>
                          </Inline>
                        ))}
                      </Stack>
                    ) : null}
                  </Stack>
                ) : null}

                {!isFree ? (
                  pendingPlan === plan.pla_codigo ? (
                    <Stack gap="sm">
                      <TextField
                        autoCapitalize="none"
                        keyboardType="email-address"
                        label="Email de pago"
                        leftAccessory={
                          <AppIcon color={colors.textMuted} name="mail-outline" size={20} />
                        }
                        onChangeText={setPayerEmail}
                        placeholder="pago@empresa.com"
                        value={payerEmail}
                      />
                      <Inline gap="sm">
                        <Button
                          onPress={() => setPendingPlan(null)}
                          size="sm"
                          style={{ flex: 1 }}
                          variant="secondary"
                        >
                          Cancelar
                        </Button>
                        <Button
                          icon="checkmark-circle"
                          loading={createSubscription.isPending}
                          onPress={() => handleSubscribe(plan.pla_codigo)}
                          size="sm"
                          style={{ flex: 1 }}
                        >
                          Confirmar
                        </Button>
                      </Inline>
                    </Stack>
                  ) : !isCurrent ? (
                    <Button
                      icon="arrow-up-circle-outline"
                      onPress={() => setPendingPlan(plan.pla_codigo)}
                      size="sm"
                      variant="secondary"
                    >
                      Suscribirme
                    </Button>
                  ) : null
                ) : null}
              </Stack>
            </Card>
          );
        })}
      </Stack>
      {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    gap: spacing.md,
  },
  scroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollBody: {
    flexGrow: 1,
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  usageCard: {
    paddingVertical: spacing.md,
  },
  limitIconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCard: {
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'visible',
    paddingVertical: spacing.md,
  },
  planCardCurrent: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    backgroundColor: colors.primarySoft,
  },
  planCardFree: {
    opacity: 0.95,
  },
  planIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planIcon: {
    backgroundColor: colors.primarySoft,
  },
  planIconCurrent: {
    backgroundColor: colors.primary,
  },
  planName: {
    fontSize: 17,
    fontWeight: '700',
    includeFontPadding: false,
    lineHeight: 24,
    flexShrink: 1,
  },
  priceRow: {
    flexWrap: 'wrap',
    paddingTop: 2,
  },
  planPrice: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    includeFontPadding: false,
    letterSpacing: -0.4,
    lineHeight: 36,
    paddingTop: 2,
  },
  planPriceUnit: {
    fontSize: 14,
    fontWeight: '500',
    includeFontPadding: false,
    lineHeight: 20,
  },
  limitsToggle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
});
