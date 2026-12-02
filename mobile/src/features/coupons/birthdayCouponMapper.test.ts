import { describe, expect, it } from 'vitest';
import { birthdayCouponsResponseSchema } from '@loopin/api-contracts';
import { mapBirthdayCoupons } from './birthdayCouponMapper';

describe('birthday coupons contract and mapper', () => {
  it('accepts backend shape with cod_prom_nom (web parity) and maps view models', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: [
        {
          cod_prom_publico: ' hbday10 ',
          cod_prom_fecha_emision: '2026-07-01T10:00:00',
          cod_prom_fecha_expiracion: '2026-12-31T00:00:00',
          cod_prom_uso_max: 3,
          cod_prom_nom: 'Café gratis',
          pro_url_foto: 'https://example.com/cafe.jpg',
          suc_nom: 'Loopin Café',
          cod_prom_tyc: 'Válido una vez.',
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

  it('falls back to pro_nom when cod_prom_nom is missing', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: [
        {
          cod_prom_publico: 'LEGACY',
          cod_prom_uso_max: 1,
          pro_nom: 'Promo legacy',
          suc_nom: 'Sucursal',
          pro_url_foto: null,
          cod_prom_fecha_emision: null,
          cod_prom_fecha_expiracion: null,
        },
      ],
      mensaje: 'ok',
    });

    expect(mapBirthdayCoupons(response).coupons[0]).toMatchObject({
      title: 'Promo legacy',
      imageUrl: null,
      issuedAt: null,
      expiresAt: null,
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

  it('accepts legacy cupones_cumpleaños key', () => {
    const response = birthdayCouponsResponseSchema.parse({
      'cupones_cumpleaños': [
        {
          cod_prom_publico: 'X',
          cod_prom_uso_max: 1,
          cod_prom_nom: 'Regalo',
          suc_nom: 'Centro',
        },
      ],
      mensaje: 'ok',
    });

    expect(response.cupones_cumpleanos).toHaveLength(1);
    expect(mapBirthdayCoupons(response).coupons[0].title).toBe('Regalo');
  });

  it('prefers coupon terms over product terms', () => {
    const response = birthdayCouponsResponseSchema.parse({
      cupones_cumpleanos: [
        {
          cod_prom_publico: 'ABC',
          cod_prom_fecha_emision: '2026-07-01',
          cod_prom_fecha_expiracion: '2026-12-31',
          cod_prom_uso_max: 1,
          cod_prom_nom: 'Promo',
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
