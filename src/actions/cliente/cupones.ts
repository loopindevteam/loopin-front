'use server';

import type { GenerarCodigoRequest, GenerarCodigoResponse } from '@/types/codigos';
import type {
    CanjearCodigoPuntosRequest,
    CanjeResponse,
} from '@/types/canje';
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
            CACHE_TAGS.productos,
            CACHE_TAGS.homeFeed,
            CACHE_TAGS.dashboard
        );
        return result;
    });
}

/** Canje de código de puntos — solo cliente (no panel encargado). */
export async function canjearCodigoPuntosAction(
    data: CanjearCodigoPuntosRequest
): Promise<ActionResult<CanjeResponse>> {
    const session = await requireRole('cliente');
    return toActionResult(async () => {
        const response = await serverFetch<unknown>('/codigos_puntos/canjear', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        safeUpdateTags(
            CACHE_TAGS.canjesPuntos,
            CACHE_TAGS.canjesCliente,
            CACHE_TAGS.tarjetas,
            CACHE_TAGS.cuponesCliente,
            CACHE_TAGS.dashboard
        );
        return {
            success: true,
            mensaje: 'Código de puntos canjeado exitosamente',
            data: response,
        };
    });
}
