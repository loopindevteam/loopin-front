import { StyleSheet } from 'react-native';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import type { RedemptionHistoryItemViewModel } from './historyMapper';

type RedemptionHistoryCardProps = {
  redemption: RedemptionHistoryItemViewModel;
};

export function RedemptionHistoryCard({ redemption }: RedemptionHistoryCardProps) {
  return (
    <Card elevated>
      <Stack gap="md">
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.titleBlock}>
            <AppText variant="subtitle">{redemption.productName}</AppText>
            <AppText muted>{redemption.branchName}</AppText>
          </Stack>
          <Badge tone="success">Completado</Badge>
        </Inline>

        <Divider />

        <Inline justify="space-between" gap="md">
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Fecha
            </AppText>
            <AppText>{redemption.dateLabel}</AppText>
            <AppText variant="caption" muted>
              {redemption.timeLabel}
            </AppText>
          </Stack>
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Código
            </AppText>
            <AppText>{redemption.publicCode}</AppText>
            {redemption.ticket ? (
              <AppText variant="caption" muted>
                Ticket {redemption.ticket}
              </AppText>
            ) : null}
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
