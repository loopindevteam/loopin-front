import { describe, expect, it } from 'vitest';
import {
  publicProductsBySucursalResponseSchema,
  publicProductsResponseSchema,
  publicPromotionsBySucursalResponseSchema,
} from '@loopin/api-contracts';
import { mapSucursalProducts, mapSucursalPromotions } from './commerceDetailMapper';
import { buildCommerceRouteId, parseCommerceRouteId } from './commerceRoute';

describe('commerce detail contracts and mappers', () => {
  it('maps public products by sucursal', () => {
    const response = publicProductsBySucursalResponseSchema.parse({
      productos: [
        {
          pro_id: '5',
          neg_id: '10',
          suc_id: '1',
          suc_nom: 'Loopin Café',
          pro_nom: 'Café',
          pro_puntos_canje: '150',
          pro_cantidad_disp: '8',
          pro_url_foto: 'https://example.com/cafe.jpg',
          cat_tip_nom: 'Bebidas',
          cat_tip_id: '2',
          pro_tip_nom: 'Canje',
          pro_tip_id: '1',
          pro_activo: 1,
          pro_tyc: 'Un café por persona.',
          rub_id: '3',
        },
      ],
      mensaje: 'Productos de la sucursal obtenidos correctamente',
    });

    expect(mapSucursalProducts(response).products[0]).toEqual({
      id: '5',
      name: 'Café',
      points: 150,
      available: 8,
      imageUrl: 'https://example.com/cafe.jpg',
      category: 'Bebidas',
      type: 'Canje',
      terms: 'Un café por persona.',
      negocioId: 10,
      sucursalId: 1,
      branchName: 'Loopin Café',
    });
  });

  it('maps global public products with pagination meta', () => {
    const response = publicProductsResponseSchema.parse({
      productos: [
        {
          pro_id: 9,
          neg_id: 2,
          suc_id: 3,
          pro_nom: 'Medialuna',
          pro_puntos_canje: 80,
          pro_cantidad_disp: 4,
          pro_url_foto: 'https://storage.example/medialuna.jpg?alt=media',
        },
      ],
      mensaje: 'Productos obtenidos correctamente',
      paginacion: {
        siguiente_cursor: 9,
        limite: 20,
        hay_mas: true,
      },
    });

    expect(mapSucursalProducts(response).products[0]).toMatchObject({
      id: '9',
      name: 'Medialuna',
      points: 80,
      imageUrl: 'https://storage.example/medialuna.jpg?alt=media',
      negocioId: 2,
      sucursalId: 3,
    });
    expect(response.paginacion.hay_mas).toBe(true);
  });

  it('maps public promotions by sucursal', () => {
    const response = publicPromotionsBySucursalResponseSchema.parse({
      codigos_promocionales: [
        {
          cod_prom_publico: ' promo10 ',
          cod_prom_nom: 'Promo Café',
          cod_prom_desc: '20%',
          cod_prom_fecha_emision: '2026-07-01',
          cod_prom_fecha_expiracion: '2026-12-31T00:00:00',
          cod_prom_uso_max: '2',
          pro_url_foto: 'URL',
          est_cod_nom: 'Activo',
          suc_nom: 'Loopin Café',
          neg_id: '10',
          suc_id: '1',
          pro_tyc: 'Tyc producto',
          cod_prom_tyc: 'Tyc cupón',
        },
      ],
      mensaje: 'Codigos promocionales obtenidos correctamente',
    });

    expect(mapSucursalPromotions(response).promotions[0]).toMatchObject({
      id: '10:1:PROMO10',
      code: 'PROMO10',
      title: 'Promo Café',
      imageUrl: null,
      expiresAt: 'jueves 31 de diciembre',
      remainingUses: 2,
      status: 'Activo',
      terms: 'Tyc cupón',
      negocioId: 10,
      sucursalId: 1,
      branchName: 'Loopin Café',
    });
  });

  it('accepts public promotions with null expiration (backend contract)', () => {
    const response = publicPromotionsBySucursalResponseSchema.parse({
      codigos_promocionales: [
        {
          neg_id: 10,
          suc_id: 1,
          cod_prom_publico: 'SIN-VENC',
          cod_prom_nom: 'Promo sin vencimiento',
          cod_prom_fecha_emision: '2026-07-01T00:00:00',
          cod_prom_fecha_expiracion: null,
          cod_prom_uso_max: 1,
          pro_url_foto: null,
          est_cod_nom: 'Activo',
          suc_nom: 'Loopin Café',
          cod_prom_tyc: null,
        },
      ],
      mensaje: 'Codigos promocionales publicos obtenidos correctamente',
    });

    expect(mapSucursalPromotions(response).promotions[0]).toMatchObject({
      id: '10:1:SIN-VENC',
      title: 'Promo sin vencimiento',
      expiresAt: null,
    });
  });

  it('builds and parses commerce route ids', () => {
    expect(buildCommerceRouteId({ negocioId: 10, sucursalId: 1 })).toBe('10-1');
    expect(parseCommerceRouteId('10-1')).toEqual({ negocioId: 10, sucursalId: 1 });
    expect(parseCommerceRouteId('bad-id')).toBeNull();
  });
});
