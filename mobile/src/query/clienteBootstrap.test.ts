import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mobileQueryKeys } from '@loopin/query-core';

const getProfile = vi.fn();
const getBirthdayCoupons = vi.fn();
const getPublicSucursales = vi.fn();
const getRubros = vi.fn();
const getPublicProducts = vi.fn();
const getPublicPromotions = vi.fn();

vi.mock('@react-native-community/netinfo', () => ({
  default: {
    addEventListener: vi.fn(),
  },
}));

vi.mock('@/auth/authService', () => ({
  getFirebaseIdToken: vi.fn(() => Promise.resolve('firebase-token')),
}));

vi.mock('@/api/client', () => ({
  createClienteApi: vi.fn(() => ({
    getProfile,
    getBirthdayCoupons,
  })),
  createCommerceApi: vi.fn(() => ({
    getPublicSucursales,
    getRubros,
    getPublicProducts,
    getPublicPromotions,
  })),
}));

import { prefetchClienteBootstrap } from './clienteBootstrap';

describe('prefetchClienteBootstrap', () => {
  beforeEach(() => {
    getProfile.mockReset();
    getBirthdayCoupons.mockReset();
    getPublicSucursales.mockReset();
    getRubros.mockReset();
    getPublicProducts.mockReset();
    getPublicPromotions.mockReset();
  });

  it('prefetches cliente bootstrap data', async () => {
    const queryClient = new QueryClient();
    getProfile.mockResolvedValueOnce({ email: 'cliente@loopin.test' });
    getBirthdayCoupons.mockResolvedValueOnce({ cupones_cumpleanos: [], mensaje: 'ok' });
    getPublicSucursales.mockResolvedValueOnce({ sucursales: [], mensaje: 'ok' });
    getRubros.mockResolvedValueOnce({ rubros: [], mensaje: 'ok' });
    getPublicProducts.mockResolvedValueOnce({
      productos: [],
      mensaje: 'ok',
      paginacion: { siguiente_cursor: null, limite: 20, hay_mas: false },
    });
    getPublicPromotions.mockResolvedValueOnce({ codigos_promocionales: [], mensaje: 'ok' });

    await prefetchClienteBootstrap(queryClient);

    expect(getProfile).toHaveBeenCalledTimes(1);
    expect(getBirthdayCoupons).toHaveBeenCalledTimes(1);
    expect(getPublicSucursales).toHaveBeenCalledTimes(1);
    expect(getRubros).toHaveBeenCalledTimes(1);
    expect(getPublicProducts).toHaveBeenCalledTimes(1);
    expect(getPublicPromotions).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(mobileQueryKeys.auth.profile())).toEqual({
      email: 'cliente@loopin.test',
    });
    expect(queryClient.getQueryData(mobileQueryKeys.cliente.birthdayCoupons())).toEqual({
      cupones_cumpleanos: [],
      mensaje: 'ok',
    });
    expect(queryClient.getQueryData(mobileQueryKeys.commerce.list())).toEqual({
      sucursales: [],
      mensaje: 'ok',
    });
    expect(queryClient.getQueryData(mobileQueryKeys.lookups.rubros())).toEqual({
      rubros: [],
      mensaje: 'ok',
    });
    expect(queryClient.getQueryData(mobileQueryKeys.commerce.publicProducts(20))).toEqual({
      pages: [
        {
          productos: [],
          mensaje: 'ok',
          paginacion: { siguiente_cursor: null, limite: 20, hay_mas: false },
        },
      ],
      pageParams: [undefined],
    });
    expect(queryClient.getQueryData(mobileQueryKeys.commerce.publicPromotions(20))).toEqual({
      codigos_promocionales: [],
      mensaje: 'ok',
    });
  });

  it('throws unauthenticated bootstrap errors', async () => {
    const queryClient = new QueryClient();
    const error = Object.assign(new Error('unauthenticated'), { status: 401 });

    getProfile.mockRejectedValueOnce(error);
    getBirthdayCoupons.mockResolvedValueOnce({ cupones_cumpleanos: [], mensaje: 'ok' });
    getPublicSucursales.mockResolvedValueOnce({ sucursales: [], mensaje: 'ok' });
    getRubros.mockResolvedValueOnce({ rubros: [], mensaje: 'ok' });
    getPublicProducts.mockResolvedValueOnce({
      productos: [],
      mensaje: 'ok',
      paginacion: { siguiente_cursor: null, limite: 20, hay_mas: false },
    });
    getPublicPromotions.mockResolvedValueOnce({ codigos_promocionales: [], mensaje: 'ok' });

    await expect(prefetchClienteBootstrap(queryClient)).rejects.toBe(error);
  });

  it('does not throw forbidden or network bootstrap errors', async () => {
    const queryClient = new QueryClient();

    getProfile.mockRejectedValueOnce(Object.assign(new Error('forbidden'), { status: 403 }));
    getBirthdayCoupons.mockRejectedValueOnce(new Error('network'));
    getPublicSucursales.mockRejectedValueOnce(new Error('network'));
    getRubros.mockRejectedValueOnce(new Error('network'));
    getPublicProducts.mockRejectedValueOnce(new Error('network'));
    getPublicPromotions.mockRejectedValueOnce(new Error('network'));

    await expect(prefetchClienteBootstrap(queryClient)).resolves.toBeUndefined();
  });
});
