import { ProductOfferCard } from './ProductOfferCard';
import type { ProductListItemViewModel } from './commerceDetailMapper';
import type { PropsWithChildren } from 'react';

type ProductCardProps = PropsWithChildren<{
  product: ProductListItemViewModel;
}>;

/** @deprecated Prefer VisualCard / ProductCouponGenerationCard */
export function ProductCard({ product, children }: ProductCardProps) {
  return (
    <ProductOfferCard name={product.name} points={product.points} imageUrl={product.imageUrl}>
      {children}
    </ProductOfferCard>
  );
}
