import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { LegalResource } from '@/config/legalResources';
import {
  AnimatedCountText,
  AppIcon,
  AppText,
  Card,
  Divider,
  Inline,
  Stack,
} from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import { readPointsSnapshot, writePointsSnapshot } from './activitySnapshot';

type AccountSupportCardProps = {
  userKey: string;
  totalPoints: number;
  credentialsCount: number;
  resources: LegalResource[];
  isDeactivating?: boolean;
  onPressActivity: () => void;
  onPressHistory: () => void;
  onPressResource: (resource: LegalResource) => void;
  onPressDarDeBaja: () => void;
};

export function AccountSupportCard({
  userKey,
  totalPoints,
  credentialsCount,
  resources,
  isDeactivating = false,
  onPressActivity,
  onPressHistory,
  onPressResource,
  onPressDarDeBaja,
}: AccountSupportCardProps) {
  const [baseline, setBaseline] = useState<number | null>(null);
  const rawDelta = baseline == null ? null : totalPoints - baseline;
  const delta =
    rawDelta != null && totalPoints === 0 && rawDelta < 0 ? null : rawDelta;

  useEffect(() => {
    let active = true;
    if (!userKey) {
      setBaseline(null);
      return;
    }

    void readPointsSnapshot(userKey).then((value) => {
      if (!active) return;
      setBaseline(value);
      void writePointsSnapshot(userKey, totalPoints);
    });
    return () => {
      active = false;
    };
  }, [totalPoints, userKey]);

  const credentialsLabel =
    credentialsCount === 1
      ? '1 credencial'
      : `${credentialsCount} credenciales`;

  return (
    <Card elevated>
      <Stack gap="xs">
        <AppText variant="subtitle">Cuenta y soporte</AppText>
        <AppText muted>Actividad, ayuda legal y opciones de cuenta.</AppText>
      </Stack>

      <View style={styles.list}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tu actividad"
          onPress={onPressActivity}
          style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
        >
          <View style={styles.iconBox}>
            <AppIcon name="stats-chart-outline" color={colors.primary} size={21} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodyMedium">Tu actividad</AppText>
            <Inline align="center" gap="sm">
              <AnimatedCountText value={totalPoints} variant="captionMedium" />
              <AppText variant="caption" muted>
                pts · {credentialsLabel}
              </AppText>
              <TrendPill delta={delta} />
            </Inline>
          </View>
          <AppIcon name="chevron-forward" color={colors.textMuted} size={20} />
        </Pressable>

        <Divider />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Historial de canjes"
          onPress={onPressHistory}
          style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
        >
          <View style={styles.iconBox}>
            <AppIcon name="receipt-outline" color={colors.primary} size={21} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodyMedium">Historial de canjes</AppText>
            <AppText variant="caption" muted>
              Movimientos y canjes recientes.
            </AppText>
          </View>
          <AppIcon name="chevron-forward" color={colors.textMuted} size={20} />
        </Pressable>

        {resources.map((resource) => (
          <View key={resource.key}>
            <Divider />
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={resource.label}
              accessibilityHint={
                resource.url
                  ? 'Abre este recurso fuera de Loopin'
                  : 'Este recurso estará disponible próximamente'
              }
              onPress={() => onPressResource(resource)}
              style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
            >
              <View style={styles.iconBox}>
                <AppIcon name={resource.icon} color={colors.primary} size={21} />
              </View>
              <View style={styles.copy}>
                <AppText variant="bodyMedium">{resource.label}</AppText>
                <AppText variant="caption" muted>
                  {resource.description}
                </AppText>
              </View>
              <AppIcon
                name={resource.url ? 'chevron-forward' : 'time-outline'}
                color={colors.textMuted}
                size={20}
              />
            </Pressable>
          </View>
        ))}

        <Divider />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dar de baja"
          accessibilityState={{ disabled: isDeactivating }}
          disabled={isDeactivating}
          onPress={onPressDarDeBaja}
          style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
        >
          <View style={[styles.iconBox, styles.iconBoxDanger]}>
            <AppIcon name="person-remove-outline" color={colors.danger} size={21} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodyMedium" style={styles.dangerLabel}>
              {isDeactivating ? 'Dando de baja…' : 'Dar de baja'}
            </AppText>
            <AppText variant="caption" muted>
              Pausá tu cuenta. Es reversible.
            </AppText>
          </View>
        </Pressable>
      </View>
    </Card>
  );
}

function TrendPill({ delta }: { delta: number | null }) {
  if (delta == null) return null;

  if (delta === 0) {
    return (
      <View style={[styles.trend, styles.trendNeutral]}>
        <AppIcon color={colors.textMuted} name="remove" size={12} />
        <AppText variant="caption" muted>
          0
        </AppText>
      </View>
    );
  }

  const up = delta > 0;
  return (
    <View style={[styles.trend, up ? styles.trendUp : styles.trendDown]}>
      <AppIcon
        color={up ? colors.success : colors.danger}
        name={up ? 'arrow-up' : 'arrow-down'}
        size={12}
      />
      <AppText variant="captionMedium" style={up ? styles.trendUpText : styles.trendDownText}>
        {Math.abs(delta).toLocaleString('es-AR')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.md },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  pressed: { opacity: 0.72 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  iconBoxDanger: {
    backgroundColor: colors.dangerSoft,
  },
  copy: { flex: 1, gap: 2 },
  dangerLabel: { color: colors.danger },
  trend: {
    alignItems: 'center',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  trendNeutral: {
    backgroundColor: colors.surfaceElevated,
  },
  trendUp: {
    backgroundColor: colors.successSoft,
  },
  trendDown: {
    backgroundColor: colors.dangerSoft,
  },
  trendUpText: {
    color: colors.success,
  },
  trendDownText: {
    color: colors.danger,
  },
});
