import { describe, expect, it } from 'vitest';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { getProductCouponGenerationState } from './productCouponGeneration';

const product: ProductListItemViewModel = {
  id: '5',
  name: 'Café gratis',
  points: 150,
  available: 2,
  imageUrl: null,
  category: 'Bebidas',
  type: 'Canje',
  terms: null,
};

const credential: ClienteCredentialViewModel = {
  id: 7,
  negocioId: 10,
  sucursalId: 1,
  cardNumber: '12345678',
  maskedCardNumber: '•••• 5678',
  points: 200,
  pointsLabel: '200 pts',
  issuedAt: null,
  branchName: 'Loopin Café',
  isActive: true,
};

describe('product coupon generation state', () => {
  it('allows generation when online, adhered, with stock and enough points', () => {
    expect(
      getProductCouponGenerationState({
        product,
        credential,
        isOffline: false,
      })
    ).toEqual({
      canStart: true,
      disabledReason: null,
    });
  });

  it('blocks generation offline', () => {
    expect(
      getProductCouponGenerationState({
        product,
        credential,
        isOffline: true,
      }).disabledReason
    ).toContain('conexión');
  });

  it('blocks generation without active credential', () => {
    expect(
      getProductCouponGenerationState({
        product,
        credential: null,
        isOffline: false,
      }).disabledReason
    ).toContain('Adherite');
  });

  it('blocks generation without stock or points', () => {
    expect(
      getProductCouponGenerationState({
        product: { ...product, available: 0 },
        credential,
        isOffline: false,
      }).disabledReason
    ).toContain('stock');

    expect(
      getProductCouponGenerationState({
        product,
        credential: { ...credential, points: 10 },
        isOffline: false,
      }).disabledReason
    ).toContain('Necesitás');
  });
});
