// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08).
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  AppIcon,
  AppText,
  Badge,
  Button,
  Card,
  Inline,
  PlanLimitNotice,
  Stack,
} from '@/components/ui';
import { useCumpleEncargado } from '@/hooks/encargado/useCupones';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { colors, radius, spacing } from '@/theme/tokens';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';
import { normalizeImageUrl } from '@/utils/imageUrl';

const PRODUCTO_PUBLICADO_EST_ID = 9;

function isProActivo(value: boolean | number | undefined) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  return false;
}

/** Panel de config del cupón de cumpleaños (paridad web CumpleanosConfigPanel). */
export function CumpleanosConfigCard() {
  const router = useRouter();
  const gate = usePlanLimitGate('productos_cumpleanios_max');
  const { data: config, isLoading, isError, refetch, isFetching } = useCumpleEncargado();

  if (isLoading) {
    return (
      <Card>
        <Inline align="center" gap="sm">
          <ActivityIndicator color={colors.primary} />
          <AppText muted variant="caption">
            Cargando cupón de cumpleaños…
          </AppText>
        </Inline>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <Stack gap="sm">
          <Inline align="center" gap="sm">
            <AppIcon color={colors.danger} name="gift-outline" size={18} />
            <AppText variant="bodyMedium">No pudimos cargar el cupón de cumpleaños</AppText>
          </Inline>
          <Button
            icon="refresh-outline"
            loading={isFetching}
            onPress={() => void refetch()}
            size="sm"
            variant="secondary"
          >
            Reintentar
          </Button>
        </Stack>
      </Card>
    );
  }

  if (!config) {
    return (
      <Stack gap="sm">
        <PlanLimitNotice gate={gate} />
        <Card>
          <Stack gap="md">
            <Inline align="center" gap="md">
              <View style={styles.iconWrap}>
                <AppIcon color={colors.primary} name="gift-outline" size={22} />
              </View>
              <Stack gap="xs" style={styles.copy}>
                <AppText variant="bodyMedium">Todavía no tenés un cupón de cumpleaños</AppText>
                <AppText muted variant="caption">
                  Elegí un producto con foto como base y configurá el cupón acá.
                </AppText>
              </Stack>
            </Inline>
            <Button
              disabled={!gate.canProceed}
              icon="gift-outline"
              onPress={() => router.push('/(encargado)/cupones/cumpleanos/nuevo' as never)}
              size="sm"
            >
              Configurar cupón
            </Button>
          </Stack>
        </Card>
      </Stack>
    );
  }

  const visible =
    isProActivo(config.pro_activo) && config.pro_est === PRODUCTO_PUBLICADO_EST_ID;
  const photo = normalizeImageUrl(config.pro_url_foto);
  const usosDef = config.cod_prom_cant_def ?? config.cod_prom_uso_max;

  return (
    <Card>
      <Stack gap="md">
        <Inline align="center" gap="md">
          <View style={styles.thumb}>
            {photo ? (
              <Image contentFit="cover" source={{ uri: photo }} style={styles.thumbImage} />
            ) : (
              <AppIcon color={colors.textMuted} name="gift-outline" size={22} />
            )}
          </View>
          <Stack gap="xs" style={styles.copy}>
            <AppText muted style={styles.eyebrow} variant="caption">
              Cupón de cumpleaños
            </AppText>
            <Inline align="center" gap="sm" style={{ flexWrap: 'wrap' }}>
              <AppText numberOfLines={1} style={styles.title} variant="bodyMedium">
                {config.pro_nom}
              </AppText>
              <Badge tone={visible ? 'success' : 'warning'}>
                {visible ? 'Visible' : 'No visible'}
              </Badge>
            </Inline>
            <AppText muted numberOfLines={2} variant="caption">
              {config.cod_prom_publico} · {config.cod_prom_uso_max}/{usosDef} usos · Vence{' '}
              {formatApiDateFriendly(config.cod_prom_fecha_expiracion)}
            </AppText>
            {!visible ? (
              <AppText style={{ color: colors.warning }} variant="caption">
                El cliente solo lo ve si el producto está activo y publicado.
              </AppText>
            ) : null}
          </Stack>
        </Inline>
        <Inline justify="flex-end">
          <Button
            icon="refresh-outline"
            onPress={() => router.push('/(encargado)/cupones/cumpleanos/renovar' as never)}
            size="xs"
            variant="secondary"
          >
            Renovar
          </Button>
        </Inline>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  thumb: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 52,
  },
  thumbImage: {
    height: '100%',
    width: '100%',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  title: {
    flexShrink: 1,
    maxWidth: '70%',
  },
});
