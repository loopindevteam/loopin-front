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
      disabledReason: 'Adherite a este comercio para canjear con tus puntos.',
    };
  }

  if (product.available <= 0) {
    return {
      canStart: false,
      disabledReason: 'Este producto no tiene stock disponible para cupón.',
    };
  }

  if (credential.points < product.points) {
    const missing = product.points - credential.points;
    return {
      canStart: false,
      disabledReason: `Te faltan ${missing.toLocaleString('es-AR')} pts para canjear este producto.`,
    };
  }

  return {
    canStart: true,
    disabledReason: null,
  };
}

export function getProductCouponConfirmMessage({
  productName,
  productPoints,
  userPoints,
}: {
  productName: string;
  productPoints: number;
  userPoints: number;
}) {
  const remaining = userPoints - productPoints;
  return (
    `¿Generar cupón de ${productName} por ${productPoints.toLocaleString('es-AR')} pts?\n` +
    `Te quedan ${remaining.toLocaleString('es-AR')} pts después de este canje.`
  );
}
