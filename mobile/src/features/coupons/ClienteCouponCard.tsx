import { Alert, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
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

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Copiar código ${coupon.code}`}
          disabled={!isActive}
          onPress={async () => {
            await Clipboard.setStringAsync(coupon.code);
            Alert.alert('Código copiado', coupon.code);
          }}
          style={[styles.codePanel, !isActive && styles.redeemedPanel]}
        >
          <View>
            <AppText variant="caption" muted>{isActive ? 'TOCÁ PARA COPIAR' : 'CÓDIGO USADO'}</AppText>
            <AppText variant="title">{coupon.code}</AppText>
          </View>
        </Pressable>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    flex: 1,
  },
  codePanel: { backgroundColor: colors.primarySoft, borderRadius: 16, padding: 16 },
  redeemedPanel: { backgroundColor: colors.background },
});
