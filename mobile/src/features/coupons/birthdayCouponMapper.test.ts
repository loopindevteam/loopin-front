import { describe, expect, it } from 'vitest';
import { birthdayCouponsResponseSchema } from '@loopin/api-contracts';
import { mapBirthdayCoupons } from './birthdayCouponMapper';

describe('birthday coupons contract and mapper', () => {
  it('accepts backend coupon arrays and maps mobile view models', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: [
        {
          cod_prom_publico: ' hbday10 ',
          cod_prom_fecha_emision: '2026-07-01T10:00:00',
          cod_prom_fecha_expiracion: '2026-12-31T00:00:00',
          cod_prom_uso_max: 3,
          pro_nom: 'Café gratis',
          pro_url_foto: 'https://example.com/cafe.jpg',
          suc_nom: 'Loopin Café',
          pro_tyc: 'Válido una vez.',
          cod_prom_tyc: null,
        },
      ],
      mensaje: 'Cupones de cumpleanos obtenidos correctamente',
    });

    expect(mapBirthdayCoupons(response)).toEqual({
      message: 'Cupones de cumpleanos obtenidos correctamente',
      coupons: [
        {
          id: 'HBDAY10',
          code: 'HBDAY10',
          title: 'Café gratis',
          businessName: 'Loopin Café',
          imageUrl: 'https://example.com/cafe.jpg',
          issuedAt: 'miércoles 1 de julio',
          expiresAt: 'jueves 31 de diciembre',
          remainingUses: 3,
          terms: 'Válido una vez.',
        },
      ],
    });
  });

  it('normalizes backend empty object to an empty coupons array', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: {},
      mensaje: 'Cliente no esta en el mes de su cumpleanos',
    });

    expect(response.cupones_cumpleanos).toEqual([]);
    expect(mapBirthdayCoupons(response)).toEqual({
      message: 'Cliente no esta en el mes de su cumpleanos',
      coupons: [],
    });
  });

  it('prefers coupon terms over product terms', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: [
        {
          cod_prom_publico: 'ABC',
          cod_prom_fecha_emision: '2026-07-01',
          cod_prom_fecha_expiracion: '2026-12-31',
          cod_prom_uso_max: 1,
          pro_nom: 'Promo',
          pro_url_foto: '',
          suc_nom: 'Sucursal',
          pro_tyc: 'Términos producto',
          cod_prom_tyc: 'Términos cupón',
        },
      ],
      mensaje: 'ok',
    });

    expect(mapBirthdayCoupons(response).coupons[0]).toMatchObject({
      imageUrl: null,
      terms: 'Términos cupón',
    });
  });
});
