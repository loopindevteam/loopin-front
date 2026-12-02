import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AnimatedCountText, AppText, Card, Divider, Inline, Stack } from '@/components/ui';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { colors, radius, spacing } from '@/theme/tokens';
import { EMPTY_HISTORY_MESSAGE } from '@/utils/historyEmptyLabel';
import { readPointsSnapshot, writePointsSnapshot } from './activitySnapshot';

type ActivityStatsCardProps = {
  userKey: string;
  totalPoints: number;
  credentials: ClienteCredentialViewModel[];
  onPressCredentials: () => void;
  onPressHistory: () => void;
};

export function ActivityStatsCard({
  userKey,
  totalPoints,
  credentials,
  onPressCredentials,
  onPressHistory,
}: ActivityStatsCardProps) {
  const [baseline, setBaseline] = useState<number | null>(null);
  const topCredentials = credentials.slice(0, 3);
  const rawDelta = baseline == null ? null : totalPoints - baseline;
  // Hide scary down-trend on empty accounts (e.g. leftover baseline from another device state).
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

  return (
    <Card elevated>
      <Stack gap="lg">
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={{ flex: 1 }}>
            <AppText variant="caption" muted>
              Tu actividad
            </AppText>
            <Inline align="center" gap="sm">
              <AnimatedCountText value={totalPoints} variant="title" />
              <AppText variant="captionMedium" muted>
                pts
              </AppText>
              <TrendPill delta={delta} />
            </Inline>
          </Stack>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver historial de canjes"
            hitSlop={8}
            onPress={onPressHistory}
            style={styles.historyButton}
          >
            <AppIcon color={colors.primary} name="receipt-outline" size={18} />
            <AppText variant="captionMedium" style={styles.historyLabel}>
              Historial
            </AppText>
          </Pressable>
        </Inline>

        <Divider />

        <Inline justify="space-between" align="center">
          <AppText variant="subtitle">
            {credentials.length} {credentials.length === 1 ? 'credencial' : 'credenciales'}
          </AppText>
          {credentials.length > 0 ? (
            <Pressable accessibilityRole="link" hitSlop={8} onPress={onPressCredentials}>
              <AppText variant="captionMedium" style={styles.link}>
                Ver todas
              </AppText>
            </Pressable>
          ) : null}
        </Inline>

        {topCredentials.length === 0 ? (
          <AppText muted>{EMPTY_HISTORY_MESSAGE}</AppText>
        ) : (
          <Stack gap="sm">
            {topCredentials.map((credential) => (
              <Inline key={credential.id} align="center" justify="space-between" gap="md">
                <Inline align="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
                  <View style={styles.dot} />
                  <AppText numberOfLines={1} style={{ flex: 1 }}>
                    {credential.branchName}
                  </AppText>
                </Inline>
                <AppText variant="captionMedium">{credential.pointsLabel}</AppText>
              </Inline>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

function TrendPill({ delta }: { delta: number | null }) {
  if (delta == null) {
    return (
      <View style={[styles.trend, styles.trendNeutral]}>
        <AppText variant="caption" muted>
          —
        </AppText>
      </View>
    );
  }

  if (delta === 0) {
    return (
      <View style={[styles.trend, styles.trendNeutral]}>
        <AppIcon color={colors.textMuted} name="remove" size={14} />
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
        size={14}
      />
      <AppText variant="captionMedium" style={up ? styles.trendUpText : styles.trendDownText}>
        {Math.abs(delta).toLocaleString('es-AR')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  historyButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    gap: spacing.xs,
    minWidth: 72,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  historyLabel: {
    color: colors.primary,
  },
  link: {
    color: colors.primary,
  },
  dot: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    height: 8,
    width: 8,
  },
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
