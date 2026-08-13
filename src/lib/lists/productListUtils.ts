import type { Product } from '@/types/product';

export function productSearchFields(producto: Product): (string | undefined | null)[] {
    return [producto.pro_nom, producto.suc_nom, producto.cat_tip_nom];
}

export function productCategoryField(producto: Product): number | undefined {
    return producto.cat_tip_id ?? producto.rub_id ?? undefined;
}
