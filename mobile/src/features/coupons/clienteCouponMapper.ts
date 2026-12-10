// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import type {
  ClienteCoupon,
  ClienteCouponsResponse,
  GenerateClienteCouponResponse,
  RedeemPointsCodeResponse,
} from '@loopin/api-contracts';

export type ClienteCouponViewModel = {
  id: string;
  code: string;
  productId: number;
  negocioId: number;
  sucursalId: number;
  productName: string;
  branchName: string;
  points: number;
  pointsLabel: string;
  /** Formatted redeemed date when API sends `can_fecha_canje`; otherwise null. */
  redeemedAtLabel: string | null;
  /** Raw ISO/datetime from API for sorting; null when absent/invalid. */
  redeemedAtIso: string | null;
};

export type ClienteCouponsViewModel = {
  coupons: ClienteCouponViewModel[];
  message: string;
};

export type GeneratedClienteCouponViewModel = {
  code: string;
  message: string;
};

export type RedeemedPointsCodeViewModel = {
  message: string;
  assignedPoints: number;
  assignedPointsLabel: string;
  branchName: string;
};

export function mapClienteCoupons(response: ClienteCouponsResponse): ClienteCouponsViewModel {
  return {
    message: response.mensaje,
    coupons: response.cupones.map(mapClienteCoupon),
  };
}

export function mapGeneratedClienteCoupon(
  response: GenerateClienteCouponResponse
): GeneratedClienteCouponViewModel {
  const code = response.codigo_cupon.trim().toUpperCase();

  return {
    code,
    message: response.mensaje,
  };
}

export function mapRedeemedPointsCode(
  response: RedeemPointsCodeResponse
): RedeemedPointsCodeViewModel {
  return {
    message: response.mensaje,
    assignedPoints: response.puntos_asignados,
    assignedPointsLabel: `${response.puntos_asignados.toLocaleString('es-AR')} pts`,
    branchName: response.sucursal.trim() || 'Comercio adherido',
  };
}

function formatRedeemedAtLabel(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('es-AR');
}

function resolveRedeemedAtIso(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return trimmed;
}

function mapClienteCoupon(coupon: ClienteCoupon): ClienteCouponViewModel {
  const code = coupon.cod_publico.trim().toUpperCase();
  const points = coupon.pro_puntos_canje;
  const redeemedAtIso = resolveRedeemedAtIso(coupon.can_fecha_canje);

  return {
    id: code,
    code,
    productId: coupon.pro_id,
    negocioId: coupon.neg_id,
    sucursalId: coupon.suc_id,
    productName: coupon.pro_nom.trim() || 'Producto',
    branchName: coupon.suc_nom.trim() || 'Comercio adherido',
    points,
    pointsLabel: `${points.toLocaleString('es-AR')} pts`,
    redeemedAtLabel: formatRedeemedAtLabel(coupon.can_fecha_canje),
    redeemedAtIso,
  };
}
