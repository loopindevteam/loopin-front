import { FlipCouponTicket } from '@/features/coupons/FlipCouponTicket';
import type { RedemptionHistoryItemViewModel } from './historyMapper';

function resolveFooterLabel(redemption: RedemptionHistoryItemViewModel): string | null {
  const hasDate =
    Boolean(redemption.dateLabel) &&
    redemption.dateLabel !== 'Cupón canjeado' &&
    redemption.dateLabel !== 'Sin fecha';

  if (hasDate) {
    return `Canjeado el ${redemption.dateLabel}`;
  }

  if (redemption.source === 'cupon' && redemption.timeLabel) {
    return redemption.timeLabel;
  }

  return 'Canjeado';
}

export function RedemptionHistoryCard({ redemption }: { redemption: RedemptionHistoryItemViewModel }) {
  const pointsMatch = redemption.timeLabel.match(/(\d[\d.]*)\s*pts/i);
  const pointsLabel = pointsMatch ? `${pointsMatch[1]} pts` : redemption.timeLabel || '—';

  return (
    <FlipCouponTicket
      branchName={redemption.branchName}
      code={redemption.publicCode}
      expiresLabel={null}
      footerLabel={resolveFooterLabel(redemption)}
      muted
      title={redemption.productName}
      usesLabel={pointsLabel}
      variant="puntos"
    />
  );
}
