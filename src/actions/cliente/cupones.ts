'use server';

import type { GenerarCodigoRequest, GenerarCodigoResponse } from '@/types/codigos';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

export async function generarCodigoClienteAction(
    data: GenerarCodigoRequest
): Promise<ActionResult<GenerarCodigoResponse>> {
    const session = await requireRole('cliente');
    return toActionResult(async () => {
        const result = await serverFetch<GenerarCodigoResponse>(
            '/codigos_clientes',
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        safeUpdateTags(
            CACHE_TAGS.cuponesCliente,
            CACHE_TAGS.tarjetas,
            CACHE_TAGS.dashboard
        );
        return result;
    });
}
