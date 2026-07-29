'use server';

import type {
    CompraAltaResponse,
    CompraAnularResponse,
    CompraFormData,
} from '@/types/venta';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateVentaTags() {
    safeUpdateTags(CACHE_TAGS.ventas, CACHE_TAGS.dashboard);
}

export async function createVentaAction(
    data: CompraFormData
): Promise<ActionResult<CompraAltaResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<CompraAltaResponse>('/compras/alta', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateVentaTags();
        return result;
    });
}

export async function anularVentaAction(
    idCompra: number
): Promise<ActionResult<CompraAnularResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<CompraAnularResponse>(
            `/compras/anular/${idCompra}`,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            }
        );
        revalidateVentaTags();
        return result;
    });
}
