import { describe, expect, it, vi } from 'vitest';
import { ApiClient, ClienteApi } from '@loopin/api-client';

describe('ClienteApi coupon endpoints', () => {
  it('requests cliente coupons by status', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          cupones: [],
          mensaje: 'ok',
        }),
        { status: 200 }
      )
    );
    const api = new ClienteApi(
      new ApiClient({
        baseUrl: 'https://api.loopin.test',
        getToken: () => 'firebase-token',
        fetchImpl,
      })
    );

    await api.getClienteCoupons(1);

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.loopin.test/codigos_clientes/1',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer firebase-token',
        }),
      })
    );
  });

  it('generates cliente coupons with the minimal backend contract', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          mensaje: 'Cupon generado exitosamente',
          codigo_cupon: 'ABC123',
        }),
        { status: 200 }
      )
    );
    const api = new ClienteApi(
      new ApiClient({
        baseUrl: 'https://api.loopin.test',
        getToken: () => 'firebase-token',
        fetchImpl,
      })
    );

    await api.generateClienteCoupon({
      pro_id: 5,
      neg_id: 10,
      suc_id: 1,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.loopin.test/codigos_clientes',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          pro_id: 5,
          neg_id: 10,
          suc_id: 1,
        }),
        headers: expect.objectContaining({
          Authorization: 'Bearer firebase-token',
          'Content-Type': 'application/json',
        }),
      })
    );
  });

  it('redeems points codes with the minimal cliente contract', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          mensaje: 'Cupon de puntos canjeado exitosamente',
          puntos_asignados: 50,
          sucursal: 'Loopin Café',
        }),
        { status: 200 }
      )
    );
    const api = new ClienteApi(
      new ApiClient({
        baseUrl: 'https://api.loopin.test',
        getToken: () => 'firebase-token',
        fetchImpl,
      })
    );

    await api.redeemPointsCode({
      cod_pun_publico: 'PUN-123',
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.loopin.test/codigos_puntos/canjear',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          cod_pun_publico: 'PUN-123',
        }),
        headers: expect.objectContaining({
          Authorization: 'Bearer firebase-token',
          'Content-Type': 'application/json',
        }),
      })
    );
  });
});
