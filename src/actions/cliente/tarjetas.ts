'use server';

import { updateTag } from 'next/cache';
import type { TarjetaApiResponse } from '@/api/endpoints/tarjeta';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';

export async function createTarjetaAction(
    suc_id: number,
    neg_id: number
): Promise<TarjetaApiResponse> {
    const session = await requireRole('cliente');
    const result = await serverFetch<TarjetaApiResponse>('/tarjeta', {
        method: 'POST',
        token: session.token,
        body: JSON.stringify({ suc_id, neg_id }),
    });
    updateTag(CACHE_TAGS.tarjetas);
    updateTag(CACHE_TAGS.sucursalesCliente);
    updateTag(CACHE_TAGS.dashboard);
    return result;
}
