// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (B-04).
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
  const title =
    normalizeText(coupon.cod_prom_nom) ??
    normalizeText(coupon.pro_nom) ??
    code;

  return {
    id: code,
    code,
    title,
    businessName: normalizeText(coupon.suc_nom) ?? 'Comercio adherido',
    imageUrl: normalizeText(coupon.pro_url_foto),
    issuedAt: formatApiDateFriendly(toDateInput(coupon.cod_prom_fecha_emision)),
    expiresAt: formatApiDateFriendly(toDateInput(coupon.cod_prom_fecha_expiracion)),
    remainingUses: coupon.cod_prom_uso_max,
    terms: normalizeText(coupon.cod_prom_tyc) ?? normalizeText(coupon.pro_tyc),
  };
}

function toDateInput(value: string | number | null | undefined): string | null {
  if (value == null) return null;
  return String(value);
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}
