'use server';

import type { TarjetaApiResponse } from '@/api/endpoints/tarjeta';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

export async function createTarjetaAction(
    suc_id: number,
    neg_id: number
): Promise<ActionResult<TarjetaApiResponse>> {
    const session = await requireRole('cliente');
    return toActionResult(async () => {
        const result = await serverFetch<TarjetaApiResponse>('/tarjeta', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify({ suc_id, neg_id }),
        });
        safeUpdateTags(
            CACHE_TAGS.tarjetas,
            CACHE_TAGS.sucursalesCliente,
            CACHE_TAGS.homeFeed,
            CACHE_TAGS.dashboard
        );
        return result;
    });
}
