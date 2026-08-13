import type { Product } from '@/types/product';

export function buildProductCategoryByName(productos: Product[]): Record<string, number> {
    const map: Record<string, number> = {};
    for (const p of productos) {
        if (p.pro_nom && p.cat_tip_id != null) {
            map[p.pro_nom] = p.cat_tip_id;
        }
    }
    return map;
}
