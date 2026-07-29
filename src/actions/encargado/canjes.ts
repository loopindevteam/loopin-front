'use server';

import type {
    CanjearCodigoClienteRequest,
    CanjearCodigoPromocionRequest,
    CanjearCodigoPuntosRequest,
    CanjeResponse,
    ValidarCodigoClienteResponse,
    ValidarCodigoPromocionResponse,
} from '@/types/canje';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateCanjeTags() {
    safeUpdateTags(
        CACHE_TAGS.canjes,
        CACHE_TAGS.canjesPromocion,
        CACHE_TAGS.canjesPuntos,
        CACHE_TAGS.canjesCliente,
        CACHE_TAGS.dashboard,
        CACHE_TAGS.cuponesCliente,
        CACHE_TAGS.tarjetas
    );
}

export async function validarCodigoClienteAction(
    codigo: string,
    dni: string
): Promise<ActionResult<ValidarCodigoClienteResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const params = new URLSearchParams({ codigo, dni });
        return serverFetch<ValidarCodigoClienteResponse>(
            `/codigos_clientes/validar?${params}`,
            { token: session.token }
        );
    });
}

export async function validarCodigoPromocionAction(
    codigo: string,
    dni: string
): Promise<ActionResult<ValidarCodigoPromocionResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const params = new URLSearchParams({ codigo, dni });
        return serverFetch<ValidarCodigoPromocionResponse>(
            `/codigos_promocion/validar?${params}`,
            { token: session.token }
        );
    });
}

export async function canjearCodigoClienteAction(
    data: CanjearCodigoClienteRequest
): Promise<ActionResult<CanjeResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const response = await serverFetch<unknown>('/codigos_clientes/canjear', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCanjeTags();
        return {
            success: true,
            mensaje: 'Código de cliente canjeado exitosamente',
            data: response,
        };
    });
}

export async function canjearCodigoPromocionAction(
    data: CanjearCodigoPromocionRequest
): Promise<ActionResult<CanjeResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const response = await serverFetch<unknown>('/codigos_promocion/canjear', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCanjeTags();
        safeUpdateTags(CACHE_TAGS.cupones);
        return {
            success: true,
            mensaje: 'Código promocional canjeado exitosamente',
            data: response,
        };
    });
}

export async function canjearCodigoPuntosAction(
    data: CanjearCodigoPuntosRequest
): Promise<ActionResult<CanjeResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const response = await serverFetch<unknown>('/codigos_puntos/canjear', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCanjeTags();
        return {
            success: true,
            mensaje: 'Código de puntos canjeado exitosamente',
            data: response,
        };
    });
}
