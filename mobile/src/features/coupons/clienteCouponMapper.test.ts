import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import {
  clienteCouponsResponseSchema,
  generateClienteCouponRequestSchema,
  generateClienteCouponResponseSchema,
  redeemPointsCodeRequestSchema,
  redeemPointsCodeResponseSchema,
} from '@loopin/api-contracts';
import { mobileQueryKeys } from '@loopin/query-core';
import { invalidateGeneratedClienteCouponQueries } from './clienteCouponInvalidation';
import { mapClienteCoupons, mapGeneratedClienteCoupon, mapRedeemedPointsCode } from './clienteCouponMapper';
import {
  buildRedeemPointsCodeRequest,
  invalidateRedeemedPointsCodeQueries,
  normalizePointsCodeInput,
  validatePointsCodeInput,
} from './pointsCodeRedemption';

describe('cliente coupon contracts and mappers', () => {
  it('normalizes cliente coupons from backend responses', () => {
    const response = clienteCouponsResponseSchema.parse({
      cupones: [
        {
          cod_publico: ' caf-123 ',
          pro_id: '5',
          neg_id: '10',
          suc_id: '1',
          pro_nom: ' Café gratis ',
          pro_puntos_canje: '150',
          suc_nom: ' Loopin Café ',
          ignored_extra_backend_field: true,
        },
      ],
      mensaje: 'Cupones obtenidos correctamente',
    });

    expect(mapClienteCoupons(response)).toEqual({
      message: 'Cupones obtenidos correctamente',
      coupons: [
        {
          id: 'CAF-123',
          code: 'CAF-123',
          productId: 5,
          negocioId: 10,
          sucursalId: 1,
          productName: 'Café gratis',
          branchName: 'Loopin Café',
          points: 150,
          pointsLabel: '150 pts',
        },
      ],
    });
  });

  it('keeps generate cliente coupon request strict and minimal', () => {
    expect(
      generateClienteCouponRequestSchema.parse({
        pro_id: '5',
        neg_id: '10',
        suc_id: '1',
      })
    ).toEqual({
      pro_id: 5,
      neg_id: 10,
      suc_id: 1,
    });

    expect(() =>
      generateClienteCouponRequestSchema.parse({
        pro_id: 5,
        neg_id: 10,
        suc_id: 1,
        usu_id: 'nope',
      })
    ).toThrow();
  });

  it('maps generated coupon response to a mobile result', () => {
    const response = generateClienteCouponResponseSchema.parse({
      mensaje: 'Cupon generado exitosamente',
      codigo_cupon: ' abc-999 ',
    });

    expect(mapGeneratedClienteCoupon(response)).toEqual({
      code: 'ABC-999',
      message: 'Cupon generado exitosamente',
    });
  });

  it('normalizes redeem points code request and response', () => {
    expect(normalizePointsCodeInput(' pun-123 ')).toBe('PUN-123');
    expect(validatePointsCodeInput(' pun-123 ')).toEqual({
      ok: true,
      code: 'PUN-123',
    });
    expect(validatePointsCodeInput('   ')).toEqual({
      ok: false,
      error: 'Ingresá el código de puntos.',
    });
    expect(buildRedeemPointsCodeRequest(' pun-123 ')).toEqual({
      cod_pun_publico: 'PUN-123',
    });
    expect(redeemPointsCodeRequestSchema.parse(buildRedeemPointsCodeRequest(' pun-123 '))).toEqual({
      cod_pun_publico: 'PUN-123',
    });
    expect(() => redeemPointsCodeRequestSchema.parse({ cod_pun_publico: '' })).toThrow();
    expect(() =>
      redeemPointsCodeRequestSchema.parse({ cod_pun_publico: 'PUN-123', usu_id: 'nope' })
    ).toThrow();

    const response = redeemPointsCodeResponseSchema.parse({
      mensaje: 'Cupon de puntos canjeado exitosamente',
      puntos_asignados: '75',
      sucursal: ' Loopin Café ',
    });

    expect(mapRedeemedPointsCode(response)).toEqual({
      message: 'Cupon de puntos canjeado exitosamente',
      assignedPoints: 75,
      assignedPointsLabel: '75 pts',
      branchName: 'Loopin Café',
    });
  });

  it('invalidates the affected coupon, credential, history and commerce product caches', async () => {
    const queryClient = new QueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    await invalidateGeneratedClienteCouponQueries(queryClient, {
      pro_id: 5,
      neg_id: 10,
      suc_id: 1,
    });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: mobileQueryKeys.cliente.coupons(1) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: mobileQueryKeys.cliente.coupons(2) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: mobileQueryKeys.cliente.credentials() });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: mobileQueryKeys.cliente.redemptionHistory(),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: mobileQueryKeys.commerce.products('10:1'),
    });
  });

  it('invalidates credentials and redemption history after redeeming points code', async () => {
    const queryClient = new QueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    await invalidateRedeemedPointsCodeQueries(queryClient);

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: mobileQueryKeys.cliente.credentials() });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: mobileQueryKeys.cliente.redemptionHistory(),
    });
  });
});
