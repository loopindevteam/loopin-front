import { FlipCouponTicket } from './FlipCouponTicket';
import type { ClienteCouponViewModel } from './clienteCouponMapper';

type ClienteCouponCardProps = {
  coupon: ClienteCouponViewModel;
  status: 'active' | 'redeemed';
  compact?: boolean;
  onCodePress?: () => void;
};

/**
 * Activos y canjeados usan el mismo `FlipCouponTicket` (fuente de verdad).
 * Canjeados van con `muted` (misma silueta, tono gris).
 */
export function ClienteCouponCard({ coupon, status, onCodePress }: ClienteCouponCardProps) {
  const isRedeemed = status === 'redeemed';
  const footerLabel = isRedeemed
    ? coupon.redeemedAtLabel
      ? `Canjeado el ${coupon.redeemedAtLabel}`
      : null
    : null;

  return (
    <FlipCouponTicket
      branchName={coupon.branchName}
      code={coupon.code}
      expiresLabel={null}
      footerLabel={footerLabel}
      muted={isRedeemed}
      onCodePress={isRedeemed ? undefined : onCodePress}
      title={coupon.productName}
      usesLabel={coupon.pointsLabel}
      variant="puntos"
    />
  );
}
