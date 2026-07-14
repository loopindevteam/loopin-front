import type {
  ClienteCardHistoryResponse,
  ClienteRedemptionHistoryResponse,
} from '@loopin/api-contracts';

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
};

export type RedemptionHistoryViewModel = {
  redemptions: RedemptionHistoryItemViewModel[];
  message: string | null;
  totalRedemptions: number;
};

export function formatHistoryDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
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
  const redemptions = response.historial_canjes.map((item, index) => ({
    id: `${item.can_fecha_canje}-${item.cod_publico ?? 'canje'}-${index}`,
    productName: item.pro_nom?.trim() || 'Beneficio canjeado',
    branchName: item.suc_nom?.trim() || 'Comercio adherido',
    publicCode: item.cod_publico?.trim() || 'Sin código',
    ticket: item.can_nro_ticket?.trim() || null,
    dateLabel: formatHistoryDate(item.can_fecha_canje),
    timeLabel: formatHistoryTime(item.can_fecha_canje),
  }));

  return {
    redemptions,
    message: response.mensaje ?? null,
    totalRedemptions: redemptions.length,
  };
}
