import type { HistorialCanjeCliente } from '@/types/canje';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

interface HistorialCanjeClienteResponse {
    historial_canjes: HistorialCanjeCliente[];
    mensaje?: string;
}

export async function getHistorialCanjesCliente(
    token: string
): Promise<HistorialCanjeCliente[]> {
    const response = await serverFetch<HistorialCanjeClienteResponse>(
        '/historial_canjes',
        {
            token,
            tags: [CACHE_TAGS.canjesCliente],
            revalidate: REVALIDATE_CATALOG,
        }
    );
    return response.historial_canjes ?? [];
}
