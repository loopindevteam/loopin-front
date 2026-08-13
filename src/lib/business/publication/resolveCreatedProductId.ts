import type { CreateProductResponse } from '@/types/domain/product';

export function resolveCreatedProductId(
    response: CreateProductResponse
): number | null {
    return response.data?.pro_id ?? null;
}
