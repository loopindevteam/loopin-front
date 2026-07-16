import { useState } from 'react';
import { AppText, InfoSheet, InfoSheetRow, VisualCard } from '@/components/ui';
import { formatOfferExpiryLabel } from '@/utils/formatApiDateFriendly';
import type { BirthdayCouponViewModel } from './birthdayCouponMapper';

type BirthdayCouponCardProps = {
  coupon: BirthdayCouponViewModel;
  compact?: boolean;
};

export function BirthdayCouponCard({ coupon, compact = false }: BirthdayCouponCardProps) {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <VisualCard
        emphasis
        fullWidth={!compact}
        imageUrl={coupon.imageUrl}
        title={coupon.title}
        badge="REGALO"
        meta={formatOfferExpiryLabel(coupon.expiresAt)}
        fallbackIcon="gift-outline"
        onInfoPress={() => setInfoOpen(true)}
      />
      <InfoSheet visible={infoOpen} onClose={() => setInfoOpen(false)} title={coupon.title}>
        <InfoSheetRow icon="storefront-outline" label="Comercio" value={coupon.businessName} />
        <InfoSheetRow icon="barcode-outline" label="Código" value={coupon.code} />
        <InfoSheetRow
          icon="calendar-outline"
          label="Vencimiento"
          value={formatOfferExpiryLabel(coupon.expiresAt)}
        />
        {coupon.terms ? (
          <InfoSheetRow icon="document-text-outline" label="Condiciones" value={coupon.terms} />
        ) : null}
      </InfoSheet>
    </>
  );
}
