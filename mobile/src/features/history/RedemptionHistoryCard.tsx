import { CouponTicketCard } from '@/features/coupons/CouponTicketCard';
import type { RedemptionHistoryItemViewModel } from './historyMapper';

function resolveAppliedLabel(redemption: RedemptionHistoryItemViewModel): string {
  const hasDate =
    Boolean(redemption.dateLabel) &&
    redemption.dateLabel !== 'Cupón canjeado' &&
    redemption.dateLabel !== 'Sin fecha';

  if (hasDate) {
    return `Canjeado el ${redemption.dateLabel}`;
  }

  return redemption.source === 'cupon' ? redemption.timeLabel : 'Canjeado';
}

export function RedemptionHistoryCard({ redemption }: { redemption: RedemptionHistoryItemViewModel }) {
  const pointsMatch = redemption.timeLabel.match(/(\d[\d.]*)\s*pts/i);
  const points = pointsMatch ? Number(pointsMatch[1].replace(/\./g, '')) : 0;
  const hasDate =
    Boolean(redemption.dateLabel) &&
    redemption.dateLabel !== 'Cupón canjeado' &&
    redemption.dateLabel !== 'Sin fecha';

  return (
    <CouponTicketCard
      productName={redemption.productName}
      branchName={redemption.branchName}
      code={redemption.publicCode}
      points={Number.isFinite(points) ? points : 0}
      status="redeemed"
      appliedLabel={resolveAppliedLabel(redemption)}
      meta={
        hasDate || redemption.ticket
          ? `${hasDate ? redemption.dateLabel : ''}${
              redemption.ticket
                ? `${hasDate ? ' · ' : ''}Ticket ${redemption.ticket}`
                : ''
            }`
          : null
      }
      copyEnabled={false}
    />
  );
}
