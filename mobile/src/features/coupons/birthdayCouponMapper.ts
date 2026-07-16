import type { BirthdayCouponsResponse, CuponCumpleanos } from '@loopin/api-contracts';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';

export type BirthdayCouponViewModel = {
  id: string;
  code: string;
  title: string;
  businessName: string;
  imageUrl: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  remainingUses: number;
  terms: string | null;
};

export type BirthdayCouponsViewModel = {
  message: string;
  coupons: BirthdayCouponViewModel[];
};

export function mapBirthdayCoupons(
  response: BirthdayCouponsResponse
): BirthdayCouponsViewModel {
  return {
    message: response.mensaje,
    coupons: response.cupones_cumpleanos.map(mapBirthdayCoupon),
  };
}

function mapBirthdayCoupon(coupon: CuponCumpleanos): BirthdayCouponViewModel {
  const code = coupon.cod_prom_publico.trim().toUpperCase();

  return {
    id: code,
    code,
    title: coupon.pro_nom.trim(),
    businessName: coupon.suc_nom.trim(),
    imageUrl: normalizeText(coupon.pro_url_foto),
    issuedAt: formatApiDateFriendly(coupon.cod_prom_fecha_emision),
    expiresAt: formatApiDateFriendly(coupon.cod_prom_fecha_expiracion),
    remainingUses: coupon.cod_prom_uso_max,
    terms: normalizeText(coupon.cod_prom_tyc) ?? normalizeText(coupon.pro_tyc),
  };
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}
