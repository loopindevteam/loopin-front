import type { ApiResponsePromocional, ApiResponsePuntos } from '@/types/codigos';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

function encargadoCuponesPath(base: string, estado?: number): string {
    if (estado == null) return base;
    return `${base}?estado=${encodeURIComponent(String(estado))}`;
}

export async function getCuponesPromocionalesEncargado(
    token: string,
    estado?: number
): Promise<ApiResponsePromocional> {
    const path = encargadoCuponesPath('/codigos_promocion/encargado', estado);
    return serverFetch<ApiResponsePromocional>(path, {
        token,
        tags: [
            CACHE_TAGS.cupones,
            estado != null ? `cupones-promo-${estado}` : 'cupones-promo-all',
        ],
        revalidate: REVALIDATE_CATALOG,
    });
}

export async function getCuponesPuntosEncargado(
    token: string,
    estado?: number
): Promise<ApiResponsePuntos> {
    const path = encargadoCuponesPath('/codigos_puntos/encargado', estado);
    return serverFetch<ApiResponsePuntos>(path, {
        token,
        tags: [
            CACHE_TAGS.cupones,
            estado != null ? `cupones-puntos-${estado}` : 'cupones-puntos-all',
        ],
        revalidate: REVALIDATE_CATALOG,
    });
}
