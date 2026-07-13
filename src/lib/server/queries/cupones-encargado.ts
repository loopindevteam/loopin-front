import type { ApiResponsePromocional, ApiResponsePuntos } from '@/types/codigos';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

export async function getCuponesPromocionalesEncargado(
    token: string,
    estado: number = 1
): Promise<ApiResponsePromocional> {
    return serverFetch<ApiResponsePromocional>(
        `/codigos_promocion/encargado/${estado}`,
        {
            token,
            tags: [CACHE_TAGS.cupones, `cupones-promo-${estado}`],
            revalidate: REVALIDATE_CATALOG,
        }
    );
}

export async function getCuponesPuntosEncargado(
    token: string,
    estado: number = 1
): Promise<ApiResponsePuntos> {
    return serverFetch<ApiResponsePuntos>(`/codigos_puntos/encargado/${estado}`, {
        token,
        tags: [CACHE_TAGS.cupones, `cupones-puntos-${estado}`],
        revalidate: REVALIDATE_CATALOG,
    });
}
