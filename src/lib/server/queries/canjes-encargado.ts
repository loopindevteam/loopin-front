import type {
    HistorialCanjeEncargadoResponse,
    HistorialCanjePromocionResponse,
    HistorialCanjePuntosResponse,
} from '@/types/canje';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_DASHBOARD,
} from '@/lib/server/cache/tags';

export async function getCanjesEncargado(
    token: string
): Promise<HistorialCanjeEncargadoResponse> {
    return serverFetch<HistorialCanjeEncargadoResponse>(
        '/historial_canjes/encargado',
        {
            token,
            tags: [CACHE_TAGS.canjes],
            revalidate: REVALIDATE_DASHBOARD,
        }
    );
}

export async function getCanjesPromocionEncargado(
    token: string
): Promise<HistorialCanjePromocionResponse> {
    return serverFetch<HistorialCanjePromocionResponse>(
        '/historial_canjes/promocion',
        {
            token,
            tags: [CACHE_TAGS.canjes, CACHE_TAGS.canjesPromocion],
            revalidate: REVALIDATE_DASHBOARD,
        }
    );
}

export async function getCanjesPuntosEncargado(
    token: string
): Promise<HistorialCanjePuntosResponse> {
    return serverFetch<HistorialCanjePuntosResponse>(
        '/historial_canjes/puntos',
        {
            token,
            tags: [CACHE_TAGS.canjes, CACHE_TAGS.canjesPuntos],
            revalidate: REVALIDATE_DASHBOARD,
        }
    );
}
