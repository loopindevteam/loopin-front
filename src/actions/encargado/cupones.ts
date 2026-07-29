'use server';

import type {
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    UpdateEstadoRequest,
    UpdateEstadoResponse,
} from '@/types/codigos';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateCuponTags() {
    safeUpdateTags(CACHE_TAGS.cupones, CACHE_TAGS.dashboard);
}

export async function createCuponPromocionAction(
    data: CreateCuponPromocionRequest
): Promise<ActionResult<unknown>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch('/codigos_promocion', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCuponTags();
        return result;
    });
}

export async function createCuponPuntosAction(
    data: CreateCuponPuntosRequest
): Promise<ActionResult<unknown>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch('/codigos_puntos', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCuponTags();
        return result;
    });
}

export async function updateEstadoPromocionalAction(
    data: UpdateEstadoRequest
): Promise<ActionResult<UpdateEstadoResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<UpdateEstadoResponse>(
            '/codigos_promocion/update_estado',
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

export async function updateEstadoPuntosAction(
    data: UpdateEstadoRequest
): Promise<ActionResult<UpdateEstadoResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<UpdateEstadoResponse>(
            '/codigos_puntos/update_estado',
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}
