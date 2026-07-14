import { describe, expect, it } from 'vitest';
import {
  clienteCardHistoryResponseSchema,
  clienteRedemptionHistoryResponseSchema,
} from '@loopin/api-contracts';
import {
  getMovementKind,
  mapCardHistory,
  mapRedemptionHistory,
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
    });
    expect(result.redemptions[1]).toMatchObject({
      productName: 'Beneficio canjeado',
      branchName: 'Comercio adherido',
      publicCode: 'Sin código',
      dateLabel: 'Sin fecha',
      timeLabel: 'Sin hora',
    });
  });

  it('classifies movements by balance delta', () => {
    expect(getMovementKind(1, 2)).toBe('credit');
    expect(getMovementKind(2, 1)).toBe('debit');
    expect(getMovementKind(2, 2)).toBe('neutral');
  });
});
