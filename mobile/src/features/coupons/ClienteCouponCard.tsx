import { CouponTicketCard } from './CouponTicketCard';
import type { ClienteCouponViewModel } from './clienteCouponMapper';

type ClienteCouponCardProps = {
  coupon: ClienteCouponViewModel;
  status: 'active' | 'redeemed';
};

/** Thin adapter — UI lives in CouponTicketCard. */
export function ClienteCouponCard({ coupon, status }: ClienteCouponCardProps) {
  return (
    <CouponTicketCard
      productName={coupon.productName}
      branchName={coupon.branchName}
      code={coupon.code}
      points={coupon.points}
      status={status}
      appliedLabel={status === 'redeemed' ? coupon.pointsLabel : null}
    />
  );
}
