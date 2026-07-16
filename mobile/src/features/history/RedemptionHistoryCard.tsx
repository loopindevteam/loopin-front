import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { RedemptionHistoryItemViewModel } from './historyMapper';

export function RedemptionHistoryCard({ redemption }: { redemption: RedemptionHistoryItemViewModel }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Canje ${redemption.productName}`} onPress={() => setExpanded((value) => !value)}>
      <Card elevated>
        <Inline align="center" gap="md">
          <View style={styles.icon}><AppIcon color={colors.primary} name="gift" size={24} /></View>
          <Stack gap="xs" style={styles.content}>
            <Inline justify="space-between" align="flex-start" gap="sm">
              <AppText variant="subtitle" numberOfLines={1} style={styles.content}>{redemption.productName}</AppText>
              <Badge tone="success">{redemption.source === 'cupon' ? 'Cupón' : 'Canje'}</Badge>
            </Inline>
            <AppText variant="captionMedium" numberOfLines={1}>{redemption.branchName}</AppText>
            <AppText variant="caption" muted>{redemption.dateLabel} · {redemption.timeLabel}</AppText>
            {expanded ? (
              <Stack gap="xs" style={styles.detail}>
                <AppText variant="caption" muted>Código {redemption.publicCode}</AppText>
                {redemption.ticket ? <AppText variant="caption" muted>Ticket {redemption.ticket}</AppText> : null}
              </Stack>
            ) : null}
          </Stack>
        </Inline>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: radius.lg, height: 52, justifyContent: 'center', width: 52 },
  content: { flex: 1, minWidth: 0 },
  detail: { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, marginTop: spacing.sm, paddingTop: spacing.sm },
});
