import { StyleSheet, View } from 'react-native';
import { AppIcon, Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius } from '@/theme/tokens';
import type { CardHistoryItemViewModel } from './historyMapper';

type CardHistoryMovementCardProps = {
  movement: CardHistoryItemViewModel;
};

export function CardHistoryMovementCard({ movement }: CardHistoryMovementCardProps) {
  const tone = movement.kind === 'credit' ? 'success' : movement.kind === 'debit' ? 'danger' : 'neutral';

  return (
    <Card elevated>
      <Inline align="center" gap="md">
        <View style={[styles.icon, movement.kind === 'credit' ? styles.credit : movement.kind === 'debit' ? styles.debit : null]}>
          <AppIcon color={movement.kind === 'credit' ? colors.success : movement.kind === 'debit' ? colors.danger : colors.textMuted} name={movement.kind === 'credit' ? 'arrow-down' : movement.kind === 'debit' ? 'arrow-up' : 'swap-vertical'} size={20} />
        </View>
        <Stack gap="xs" style={styles.titleBlock}>
          <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.titleBlock}>
            <AppText variant="subtitle">{movement.title}</AppText>
            <AppText variant="caption" muted>
              {movement.dateLabel} · {movement.timeLabel}
            </AppText>
          </Stack>
          <Badge tone={tone}>{movement.pointsLabel}</Badge>
        </Inline>
        <AppText variant="caption" muted>Saldo {movement.balanceAfter.toLocaleString('es-AR')} pts</AppText>
      </Stack>
      </Inline>
    </Card>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  icon: { alignItems: 'center', backgroundColor: colors.background, borderRadius: radius.pill, height: 42, justifyContent: 'center', width: 42 },
  credit: { backgroundColor: '#E7F7EF' },
  debit: { backgroundColor: '#FCEBEC' },
});
