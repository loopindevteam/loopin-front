import { describe, expect, it } from 'vitest';
import {
  clienteCardHistoryResponseSchema,
  clienteRedemptionHistoryResponseSchema,
} from '@loopin/api-contracts';
import {
  getMovementKind,
  mapCardHistory,
  mapRedemptionHistory,
  mergeRedemptionHistoryWithCoupons,
} from './historyMapper';

describe('history mapper', () => {
  it('maps card movements with normalized numeric fields and stats', () => {
    const parsed = clienteCardHistoryResponseSchema.parse({
      historial_tarjeta: [
        {
          tra_tip_nom: 'Compra',
          his_tar_puntos_trans: '50',
          his_tar_saldo_anterior: '10',
          his_tar_saldo_nuevo: '60',
          his_tar_fecha_trans: '2026-07-10T12:30:00Z',
        },
        {
          tra_tip_nom: 'Canje',
          his_tar_puntos_trans: 20,
          his_tar_saldo_anterior: 60,
          his_tar_saldo_nuevo: 40,
          his_tar_fecha_trans: '2026-07-11T13:00:00Z',
        },
      ],
      mensaje: 'Historial de tarjetas obtenido correctamente',
    });

    const result = mapCardHistory(parsed);

    expect(result.totalMovements).toBe(2);
    expect(result.currentBalance).toBe(60);
    expect(result.creditedPoints).toBe(50);
    expect(result.debitedPoints).toBe(20);
    expect(result.movements[0]).toMatchObject({
      title: 'Compra',
      points: 50,
      pointsLabel: '+50 pts',
      kind: 'credit',
    });
    expect(result.movements[1]).toMatchObject({
      title: 'Canje',
      points: -20,
      pointsLabel: '-20 pts',
      kind: 'debit',
    });
  });

  it('maps redemption history with safe fallbacks', () => {
    const parsed = clienteRedemptionHistoryResponseSchema.parse({
      historial_canjes: [
        {
          can_fecha_canje: '2026-07-12T18:00:00Z',
          cod_publico: 'ABC123',
          suc_nom: 'Sucursal Centro',
          pro_nom: 'Café gratis',
        },
        {
          can_fecha_canje: 'bad-date',
          cod_publico: null,
          suc_nom: null,
          pro_nom: null,
        },
      ],
      mensaje: 'Historial de canjes obtenido correctamente',
    });

    const result = mapRedemptionHistory(parsed);

    expect(result.totalRedemptions).toBe(2);
    expect(result.redemptions[0]).toMatchObject({
      productName: 'Café gratis',
      branchName: 'Sucursal Centro',
      publicCode: 'ABC123',
      source: 'canje',
    });
    expect(result.redemptions[1]).toMatchObject({
      productName: 'Beneficio canjeado',
      branchName: 'Comercio adherido',
      publicCode: 'Sin código',
      dateLabel: 'Sin fecha',
      timeLabel: 'Sin hora',
    });
  });

  it('merges redeemed coupons that are missing from the canje history API', () => {
    const merged = mergeRedemptionHistoryWithCoupons(
      [
        {
          id: '1',
          productName: 'Café',
          branchName: 'Centro',
          publicCode: 'ABC123',
          ticket: null,
          dateLabel: '12 jul 2026',
          timeLabel: '15:00',
          occurredAt: 100,
          source: 'canje',
        },
      ],
      [
        { code: 'ABC123', productName: 'Café', branchName: 'Centro', pointsLabel: '50 pts' },
        { code: 'XYZ999', productName: 'Promo', branchName: 'Norte', pointsLabel: '100 pts' },
      ]
    );

    expect(merged).toHaveLength(2);
    expect(merged.map((item) => item.publicCode)).toEqual(['ABC123', 'XYZ999']);
    expect(merged[1]?.source).toBe('cupon');
    expect(merged[1]?.dateLabel).toBe('Cupón canjeado');
    expect(merged[1]?.occurredAt).toBe(0);
  });

  it('uses can_fecha_canje from redeemed coupons when merging history extras', () => {
    const merged = mergeRedemptionHistoryWithCoupons(
      [],
      [
        {
          code: 'XYZ999',
          productName: 'Promo',
          branchName: 'Norte',
          pointsLabel: '100 pts',
          redeemedAtLabel: '21/7/2026',
          redeemedAtIso: '2026-07-21T15:30:00Z',
        },
      ]
    );

    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      publicCode: 'XYZ999',
      source: 'cupon',
      dateLabel: '21/7/2026',
      timeLabel: '100 pts',
      occurredAt: new Date('2026-07-21T15:30:00Z').getTime(),
    });
  });

  it('classifies movements by balance delta', () => {
    expect(getMovementKind(1, 2)).toBe('credit');
    expect(getMovementKind(2, 1)).toBe('debit');
    expect(getMovementKind(2, 2)).toBe('neutral');
  });
});
