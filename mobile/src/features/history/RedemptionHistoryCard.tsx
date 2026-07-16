import { CouponTicketCard } from '@/features/coupons/CouponTicketCard';
import type { RedemptionHistoryItemViewModel } from './historyMapper';

export function RedemptionHistoryCard({ redemption }: { redemption: RedemptionHistoryItemViewModel }) {
  const pointsMatch = redemption.timeLabel.match(/(\d[\d.]*)\s*pts/i);
  const points = pointsMatch ? Number(pointsMatch[1].replace(/\./g, '')) : 0;

  return (
    <CouponTicketCard
      productName={redemption.productName}
      branchName={redemption.branchName}
      code={redemption.publicCode}
      points={Number.isFinite(points) ? points : 0}
      status="redeemed"
      appliedLabel={redemption.source === 'cupon' ? redemption.timeLabel : 'Canjeado'}
      meta={`${redemption.dateLabel}${redemption.ticket ? ` · Ticket ${redemption.ticket}` : ''}`}
      copyEnabled={false}
    />
  );
}
