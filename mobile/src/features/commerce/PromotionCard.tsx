import * as Clipboard from 'expo-clipboard';
import { useOverlay } from '@/context/OverlayContext';
import { FlipCouponTicket } from '@/features/coupons/FlipCouponTicket';
import type { PromotionListItemViewModel } from './commerceDetailMapper';

type PromotionCardProps = {
  promotion: PromotionListItemViewModel;
};

/** Puerto de `PromoCuponCard.tsx` (web) — mismo `FlipCouponTicket` variant="promo". */
export function PromotionCard({ promotion }: PromotionCardProps) {
  const overlay = useOverlay();

  async function handleCopy() {
    await Clipboard.setStringAsync(promotion.code);
    overlay.toast({ message: 'Código copiado', variant: 'success' });
  }

  return (
    <FlipCouponTicket
      branchName={promotion.branchName ?? 'Comercio adherido'}
      code={promotion.code}
      expiresLabel={promotion.expiresAt ?? 'Sin fecha'}
      onCodePress={() => void handleCopy()}
      terms={promotion.terms}
      title={promotion.title}
      usesLabel={String(promotion.remainingUses)}
      variant="promo"
    />
  );
}
