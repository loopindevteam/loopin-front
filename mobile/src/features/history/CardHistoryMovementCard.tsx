import { StyleSheet } from 'react-native';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import type { CardHistoryItemViewModel } from './historyMapper';

type CardHistoryMovementCardProps = {
  movement: CardHistoryItemViewModel;
};

export function CardHistoryMovementCard({ movement }: CardHistoryMovementCardProps) {
  const tone = movement.kind === 'credit' ? 'success' : movement.kind === 'debit' ? 'danger' : 'neutral';

  return (
    <Card elevated>
      <Stack gap="md">
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.titleBlock}>
            <AppText variant="subtitle">{movement.title}</AppText>
            <AppText muted>
              {movement.dateLabel} · {movement.timeLabel}
            </AppText>
          </Stack>
          <Badge tone={tone}>{movement.pointsLabel}</Badge>
        </Inline>

        <Divider />

        <Inline justify="space-between" gap="md">
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Saldo anterior
            </AppText>
            <AppText>{movement.balanceBefore.toLocaleString('es-AR')} pts</AppText>
          </Stack>
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Saldo nuevo
            </AppText>
            <AppText>{movement.balanceAfter.toLocaleString('es-AR')} pts</AppText>
          </Stack>
        </Inline>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  metaBlock: {
    flex: 1,
  },
});
