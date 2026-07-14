import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';

export type ProductCouponGenerationState = {
  canStart: boolean;
  disabledReason: string | null;
};

export function getProductCouponGenerationState({
  product,
  credential,
  isOffline,
}: {
  product: ProductListItemViewModel;
  credential: ClienteCredentialViewModel | null;
  isOffline: boolean;
}): ProductCouponGenerationState {
  if (isOffline) {
    return {
      canStart: false,
      disabledReason: 'Necesitás conexión para generar un cupón.',
    };
  }

  if (!credential) {
    return {
      canStart: false,
      disabledReason: 'Adherite a este comercio para generar cupones con puntos.',
    };
  }

  if (product.available <= 0) {
    return {
      canStart: false,
      disabledReason: 'Este producto no tiene stock disponible para cupón.',
    };
  }

  if (credential.points < product.points) {
    return {
      canStart: false,
      disabledReason: `Necesitás ${product.points.toLocaleString('es-AR')} pts y tenés ${credential.points.toLocaleString('es-AR')} pts.`,
    };
  }

  return {
    canStart: true,
    disabledReason: null,
  };
}
