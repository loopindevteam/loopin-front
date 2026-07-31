import { CouponTicketCard } from './CouponTicketCard';
import type { ClienteCouponViewModel } from './clienteCouponMapper';

type ClienteCouponCardProps = {
  coupon: ClienteCouponViewModel;
  status: 'active' | 'redeemed';
  compact?: boolean;
};

/** Thin adapter — UI lives in CouponTicketCard. */
export function ClienteCouponCard({ coupon, status, compact = false }: ClienteCouponCardProps) {
  return (
    <CouponTicketCard
      compact={compact}
      productName={coupon.productName}
      branchName={coupon.branchName}
      code={coupon.code}
      points={coupon.points}
      status={status}
      appliedLabel={
        status === 'redeemed'
          ? coupon.redeemedAtLabel
            ? `Canjeado el ${coupon.redeemedAtLabel}`
            : coupon.pointsLabel
          : null
      }
      meta={
        status === 'redeemed' && coupon.redeemedAtLabel
          ? `Canjeado el ${coupon.redeemedAtLabel}`
          : null
      }
    />
  );
}
