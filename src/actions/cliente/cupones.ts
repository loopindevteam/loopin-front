'use server';

import { updateTag } from 'next/cache';
import type { GenerarCodigoRequest, GenerarCodigoResponse } from '@/types/codigos';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';

export async function generarCodigoClienteAction(
    data: GenerarCodigoRequest
): Promise<GenerarCodigoResponse> {
    const session = await requireRole('cliente');
    const result = await serverFetch<GenerarCodigoResponse>('/codigos_clientes', {
        method: 'POST',
        token: session.token,
        body: JSON.stringify(data),
    });
    updateTag(CACHE_TAGS.cuponesCliente);
    updateTag(CACHE_TAGS.tarjetas);
    updateTag(CACHE_TAGS.dashboard);
    return result;
}
