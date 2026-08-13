import type { CodigoPromocional } from '@/types/codigos';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

export async function getPromocionesPublicas(token: string): Promise<CodigoPromocional[]> {
    const response = await serverFetch<{ codigos_promocionales: CodigoPromocional[] }>(
        '/codigos_promocion/publicos',
        {
            token,
            tags: [CACHE_TAGS.promociones],
            revalidate: REVALIDATE_CATALOG,
        }
    );
    return response.codigos_promocionales ?? [];
}
