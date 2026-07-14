import { StyleSheet } from 'react-native';
import { AppText, Badge, Card, Divider, Inline, Stack } from '@/components/ui';
import { colors } from '@/theme/tokens';
import type { ClienteCouponViewModel } from './clienteCouponMapper';

type ClienteCouponCardProps = {
  coupon: ClienteCouponViewModel;
  status: 'active' | 'redeemed';
};

export function ClienteCouponCard({ coupon, status }: ClienteCouponCardProps) {
  const isActive = status === 'active';

  return (
    <Card elevated accessibilityLabel={`Cupón ${coupon.productName} en ${coupon.branchName}`}>
      <Stack gap="md">
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.titleBlock}>
            <Badge tone={isActive ? 'success' : 'neutral'}>
              {isActive ? 'Activo' : 'Canjeado'}
            </Badge>
            <AppText variant="subtitle">{coupon.productName}</AppText>
            <AppText muted>{coupon.branchName}</AppText>
          </Stack>
          <Badge tone="primary">{coupon.pointsLabel}</Badge>
        </Inline>

        <Divider />

        <Stack gap="xs">
          <AppText variant="caption" muted>
            Código
          </AppText>
          <AppText variant="title">{coupon.code}</AppText>
        </Stack>

        <AppText variant="caption" style={isActive ? styles.hint : styles.mutedHint}>
          {isActive
            ? 'Mostrá este código en el comercio para que confirmen el canje.'
            : 'Este cupón ya figura como canjeado por el comercio.'}
        </AppText>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    flex: 1,
  },
  hint: {
    color: colors.success,
  },
  mutedHint: {
    color: colors.textMuted,
  },
});
