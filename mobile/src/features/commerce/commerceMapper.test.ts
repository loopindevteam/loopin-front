import { describe, expect, it } from 'vitest';
import {
  publicSucursalesResponseSchema,
  rubrosResponseSchema,
} from '@loopin/api-contracts';
import { filterCommerces, mapPublicSucursales, mapRubros } from './commerceMapper';

describe('commerce contract and mapper', () => {
  it('accepts backend sucursales shape and maps mobile commerce items', () => {
    const response = publicSucursalesResponseSchema.parse({
      sucursales: [
        {
          suc_id: '1',
          neg_id: '10',
          suc_nom: 'Café Río',
          suc_dir: 'Av. Siempre Viva 123',
          suc_cel: '1122334455',
          suc_url_foto: 'https://example.com/cafe.jpg',
          suc_color: '#123ABC',
          rub_id: '2',
          rub_nom: 'Cafetería',
        },
      ],
      mensaje: 'sucursales obtenidas correctamente',
    });

    expect(mapPublicSucursales(response).commerces[0]).toMatchObject({
      id: '10:1',
      sucursalId: 1,
      negocioId: 10,
      name: 'Café Río',
      address: 'Av. Siempre Viva 123',
      phone: '1122334455',
      imageUrl: 'https://example.com/cafe.jpg',
      rubroId: 2,
      rubroName: 'Cafetería',
      initials: 'CR',
    });
    expect(mapPublicSucursales(response).commerces[0]?.color).toMatch(/^#[0-9A-F]{6}$/);
    expect(mapPublicSucursales(response).commerces[0]?.color).not.toBe('#123ABC');
    expect(mapPublicSucursales(response).commerces[0]?.lat).toBeNull();
    expect(mapPublicSucursales(response).commerces[0]?.lng).toBeNull();
  });

  it('maps sucursal coordinates when the API sends them', () => {
    const response = publicSucursalesResponseSchema.parse({
      sucursales: [
        {
          suc_id: 1,
          neg_id: 10,
          suc_nom: 'Café Río',
          suc_dir: 'San martin 780',
          rub_id: 2,
          suc_lat: '-34.6037',
          suc_lng: '-58.3816',
        },
      ],
      mensaje: 'ok',
    });

    expect(mapPublicSucursales(response).commerces[0]).toMatchObject({
      lat: -34.6037,
      lng: -58.3816,
    });
  });

  it('normalizes placeholder images and invalid colors', () => {
    const response = publicSucursalesResponseSchema.parse({
      sucursales: [
        {
          suc_id: 1,
          neg_id: 10,
          suc_nom: 'Comercio',
          suc_dir: null,
          suc_cel: '',
          suc_url_foto: 'URL',
          suc_color: '#FFFFF',
          rub_id: 1,
          rub_nom: null,
        },
      ],
      mensaje: 'ok',
    });

    expect(mapPublicSucursales(response).commerces[0]).toMatchObject({
      imageUrl: null,
      color: '#7B61FF',
      phone: null,
      address: null,
      rubroName: 'Comercio',
    });
  });

  it('filters by search text without accents and by rubro', () => {
    const { commerces } = mapPublicSucursales(
      publicSucursalesResponseSchema.parse({
        sucursales: [
          {
            suc_id: 1,
            neg_id: 10,
            suc_nom: 'Café Río',
            suc_dir: 'Centro',
            suc_cel: null,
            suc_url_foto: null,
            suc_color: null,
            rub_id: 2,
            rub_nom: 'Cafetería',
          },
          {
            suc_id: 2,
            neg_id: 20,
            suc_nom: 'Pizza Loop',
            suc_dir: 'Norte',
            suc_cel: null,
            suc_url_foto: null,
            suc_color: null,
            rub_id: 3,
            rub_nom: 'Pizzería',
          },
        ],
        mensaje: 'ok',
      })
    );

    expect(filterCommerces(commerces, { search: 'cafe', rubroId: null })).toHaveLength(1);
    expect(filterCommerces(commerces, { search: '', rubroId: 3 })[0]?.name).toBe(
      'Pizza Loop'
    );
  });

  it('filters by adhered commerce ids', () => {
    const { commerces } = mapPublicSucursales(
      publicSucursalesResponseSchema.parse({
        sucursales: [
          {
            suc_id: 1,
            neg_id: 10,
            suc_nom: 'Café Río',
            suc_dir: null,
            suc_cel: null,
            suc_url_foto: null,
            suc_color: null,
            rub_id: 2,
            rub_nom: 'Cafetería',
          },
          {
            suc_id: 2,
            neg_id: 20,
            suc_nom: 'Pizza Loop',
            suc_dir: null,
            suc_cel: null,
            suc_url_foto: null,
            suc_color: null,
            rub_id: 3,
            rub_nom: 'Pizzería',
          },
        ],
        mensaje: 'ok',
      })
    );

    expect(
      filterCommerces(commerces, {
        scope: 'adhered',
        adheredCommerceIds: new Set(['10:1']),
      })
    ).toEqual([commerces[0]]);
  });

  it('maps rubros sorted by label', () => {
    const response = rubrosResponseSchema.parse({
      rubros: [
        { rub_id: 2, rub_nom: 'Zeta' },
        { rub_id: 1, rub_nom: 'Almacén' },
      ],
      mensaje: 'Rubros obtenidos correctamente',
    });

    expect(mapRubros(response)).toEqual([
      { id: 1, label: 'Almacén' },
      { id: 2, label: 'Zeta' },
    ]);
  });
});
