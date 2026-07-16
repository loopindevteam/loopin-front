import type { PropsWithChildren } from 'react';
import { ProductOfferCard } from './ProductOfferCard';
import type { ProductListItemViewModel } from './commerceDetailMapper';

type ProductCardProps = PropsWithChildren<{
  product: ProductListItemViewModel;
}>;

/** @deprecated Prefer ProductOfferCard — thin adapter for existing call sites. */
export function ProductCard({ product, children }: ProductCardProps) {
  return (
    <ProductOfferCard name={product.name} points={product.points} imageUrl={product.imageUrl}>
      {children}
    </ProductOfferCard>
  );
}
