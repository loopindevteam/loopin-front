import type { ComercioEncargadoResponse } from '@/types/sucursal';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_STATIC,
} from '@/lib/server/cache/tags';

export async function getComercioEncargado(
    token: string
): Promise<ComercioEncargadoResponse> {
    return serverFetch<ComercioEncargadoResponse>(
        '/encargado_sucursal/sucursal',
        {
            token,
            tags: [CACHE_TAGS.sucursales, 'comercio-encargado'],
            revalidate: REVALIDATE_STATIC,
        }
    );
}
