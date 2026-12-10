// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import type {
  ClienteCardHistoryResponse,
  ClienteRedemptionHistoryResponse,
} from '@loopin/api-contracts';
import { formatFriendlyDate } from '@/utils/formatFriendlyDate';

export type CardHistoryMovementKind = 'credit' | 'debit' | 'neutral';

export type CardHistoryItemViewModel = {
  id: string;
  title: string;
  points: number;
  pointsLabel: string;
  balanceBefore: number;
  balanceAfter: number;
  dateLabel: string;
  timeLabel: string;
  kind: CardHistoryMovementKind;
};

export type CardHistoryViewModel = {
  movements: CardHistoryItemViewModel[];
  message: string | null;
  totalMovements: number;
  currentBalance: number;
  creditedPoints: number;
  debitedPoints: number;
};

export type RedemptionHistoryItemViewModel = {
  id: string;
  productName: string;
  branchName: string;
  publicCode: string;
  ticket: string | null;
  dateLabel: string;
  timeLabel: string;
  /** Epoch ms for sorting; 0 when unknown. */
  occurredAt: number;
  source: 'canje' | 'cupon';
};

export type RedemptionHistoryViewModel = {
  redemptions: RedemptionHistoryItemViewModel[];
  message: string | null;
  totalRedemptions: number;
};

export function formatHistoryDate(value: string): string {
  return formatFriendlyDate(value);
}

export function formatHistoryTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin hora';
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getMovementKind(balanceBefore: number, balanceAfter: number): CardHistoryMovementKind {
  if (balanceAfter > balanceBefore) return 'credit';
  if (balanceAfter < balanceBefore) return 'debit';
  return 'neutral';
}

export function mapCardHistory(response: ClienteCardHistoryResponse): CardHistoryViewModel {
  const movements = response.historial_tarjeta.map((item, index) => {
    const kind = getMovementKind(item.his_tar_saldo_anterior, item.his_tar_saldo_nuevo);
    const signedPoints =
      kind === 'debit'
        ? -Math.abs(item.his_tar_puntos_trans)
        : kind === 'credit'
          ? Math.abs(item.his_tar_puntos_trans)
          : item.his_tar_puntos_trans;

    return {
      id: `${item.his_tar_fecha_trans}-${item.tra_tip_nom}-${index}`,
      title: item.tra_tip_nom,
      points: signedPoints,
      pointsLabel: `${signedPoints > 0 ? '+' : ''}${signedPoints.toLocaleString('es-AR')} pts`,
      balanceBefore: item.his_tar_saldo_anterior,
      balanceAfter: item.his_tar_saldo_nuevo,
      dateLabel: formatHistoryDate(item.his_tar_fecha_trans),
      timeLabel: formatHistoryTime(item.his_tar_fecha_trans),
      kind,
    };
  });

  return {
    movements,
    message: response.mensaje ?? null,
    totalMovements: movements.length,
    currentBalance: movements[0]?.balanceAfter ?? 0,
    creditedPoints: movements
      .filter((movement) => movement.kind === 'credit')
      .reduce((total, movement) => total + Math.abs(movement.points), 0),
    debitedPoints: movements
      .filter((movement) => movement.kind === 'debit')
      .reduce((total, movement) => total + Math.abs(movement.points), 0),
  };
}

export function mapRedemptionHistory(
  response: ClienteRedemptionHistoryResponse
): RedemptionHistoryViewModel {
  const redemptions = response.historial_canjes.map((item, index) => {
    const occurredAt = parseHistoryTimestamp(item.can_fecha_canje);
    return {
      id: `${item.can_fecha_canje}-${item.cod_publico ?? 'canje'}-${index}`,
      productName: item.pro_nom?.trim() || 'Beneficio canjeado',
      branchName: item.suc_nom?.trim() || 'Comercio adherido',
      publicCode: item.cod_publico?.trim() || 'Sin código',
      ticket: item.can_nro_ticket?.trim() || null,
      dateLabel: formatHistoryDate(item.can_fecha_canje),
      timeLabel: formatHistoryTime(item.can_fecha_canje),
      occurredAt,
      source: 'canje' as const,
    };
  });

  return {
    redemptions,
    message: response.mensaje ?? null,
    totalRedemptions: redemptions.length,
  };
}

export function parseHistoryTimestamp(value: string): number {
  const date = new Date(value);
  const ms = date.getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

/** Unions confirmed canjes with redeemed coupons missing from the history API. */
export function mergeRedemptionHistoryWithCoupons(
  redemptions: RedemptionHistoryItemViewModel[],
  redeemedCoupons: Array<{
    code: string;
    productName: string;
    branchName: string;
    pointsLabel: string;
    redeemedAtLabel?: string | null;
    redeemedAtIso?: string | null;
  }>
): RedemptionHistoryItemViewModel[] {
  const seenCodes = new Set(
    redemptions
      .map((item) => item.publicCode.trim().toUpperCase())
      .filter((code) => code && code !== 'SIN CÓDIGO' && code !== 'SIN CODIGO')
  );

  const extras: RedemptionHistoryItemViewModel[] = redeemedCoupons
    .filter((coupon) => {
      const code = coupon.code.trim().toUpperCase();
      return code && !seenCodes.has(code);
    })
    .map((coupon, index) => {
      const redeemedAtIso = coupon.redeemedAtIso?.trim() || null;
      const occurredAt = redeemedAtIso ? parseHistoryTimestamp(redeemedAtIso) : 0;
      const redeemedAtLabel = coupon.redeemedAtLabel?.trim() || null;

      return {
        id: `cupon-${coupon.code}-${index}`,
        productName: coupon.productName,
        branchName: coupon.branchName,
        publicCode: coupon.code.trim().toUpperCase(),
        ticket: null,
        dateLabel:
          redeemedAtLabel ||
          (redeemedAtIso && occurredAt > 0
            ? formatHistoryDate(redeemedAtIso)
            : 'Cupón canjeado'),
        timeLabel: coupon.pointsLabel,
        occurredAt,
        source: 'cupon' as const,
      };
    });

  return [...redemptions, ...extras].sort((a, b) => {
    if (a.occurredAt !== b.occurredAt) return b.occurredAt - a.occurredAt;
    return a.productName.localeCompare(b.productName, 'es');
  });
}
