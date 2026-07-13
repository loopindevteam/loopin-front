import type { Tarjeta } from '@/types/canje';
import type { HistorialItem } from '@/api/endpoints/tarjeta';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

interface TarjetaApiResponse {
    tarjetas: Tarjeta[];
    mensaje?: string;
}

interface HistorialTarjetaResponse {
    historial_tarjeta: HistorialItem[];
    mensaje?: string;
}

export async function getTarjetasActivas(token: string): Promise<Tarjeta[]> {
    const response = await serverFetch<TarjetaApiResponse>('/tarjetas/1', {
        token,
        tags: [CACHE_TAGS.tarjetas],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.tarjetas ?? [];
}

export async function getHistorialTarjeta(
    token: string,
    tarjetaId: number
): Promise<HistorialItem[]> {
    const response = await serverFetch<HistorialTarjetaResponse>(
        `/historial_tarjeta/${tarjetaId}`,
        {
            token,
            tags: [CACHE_TAGS.historialTarjeta(tarjetaId)],
            revalidate: REVALIDATE_CATALOG,
        }
    );
    return response.historial_tarjeta ?? [];
}
