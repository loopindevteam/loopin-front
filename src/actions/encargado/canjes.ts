'use server';

import { updateTag } from 'next/cache';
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

function revalidateCanjeTags() {
    updateTag(CACHE_TAGS.canjes);
    updateTag(CACHE_TAGS.canjesPromocion);
    updateTag(CACHE_TAGS.canjesPuntos);
    updateTag(CACHE_TAGS.canjesCliente);
    updateTag(CACHE_TAGS.dashboard);
    updateTag(CACHE_TAGS.cuponesCliente);
    updateTag(CACHE_TAGS.tarjetas);
}

export async function validarCodigoClienteAction(
    codigo: string,
    dni: string
): Promise<ValidarCodigoClienteResponse> {
    const session = await requireRole('encargado');
    const params = new URLSearchParams({ codigo, dni });
    return serverFetch<ValidarCodigoClienteResponse>(
        `/codigos_clientes/validar?${params}`,
        { token: session.token }
    );
}

export async function validarCodigoPromocionAction(
    codigo: string,
    dni: string
): Promise<ValidarCodigoPromocionResponse> {
    const session = await requireRole('encargado');
    const params = new URLSearchParams({ codigo, dni });
    return serverFetch<ValidarCodigoPromocionResponse>(
        `/codigos_promocion/validar?${params}`,
        { token: session.token }
    );
}

export async function canjearCodigoClienteAction(
    data: CanjearCodigoClienteRequest
): Promise<CanjeResponse> {
    const session = await requireRole('encargado');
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
}

export async function canjearCodigoPromocionAction(
    data: CanjearCodigoPromocionRequest
): Promise<CanjeResponse> {
    const session = await requireRole('encargado');
    const response = await serverFetch<unknown>('/codigos_promocion/canjear', {
        method: 'POST',
        token: session.token,
        body: JSON.stringify(data),
    });
    revalidateCanjeTags();
    updateTag(CACHE_TAGS.cupones);
    return {
        success: true,
        mensaje: 'Código promocional canjeado exitosamente',
        data: response,
    };
}

export async function canjearCodigoPuntosAction(
    data: CanjearCodigoPuntosRequest
): Promise<CanjeResponse> {
    const session = await requireRole('encargado');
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
}
