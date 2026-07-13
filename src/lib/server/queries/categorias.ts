import type { Rubros } from '@/types/CategoriaProducto';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

interface RubrosApiResponse {
    rubros: Rubros[];
}

export async function getRubros(token: string): Promise<Rubros[]> {
    const response = await serverFetch<RubrosApiResponse>('/rubros', {
        token,
        tags: [CACHE_TAGS.rubros],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.rubros ?? [];
}
