import type { BirthdayCouponsResponse, CuponCumpleanos } from '@loopin/api-contracts';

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
    issuedAt: formatDate(coupon.cod_prom_fecha_emision),
    expiresAt: formatDate(coupon.cod_prom_fecha_expiracion),
    remainingUses: coupon.cod_prom_uso_max,
    terms: normalizeText(coupon.cod_prom_tyc) ?? normalizeText(coupon.pro_tyc),
  };
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function formatDate(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized) return null;

  const dateOnly = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return `${day}/${month}/${year}`;
  }

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return normalized;

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
