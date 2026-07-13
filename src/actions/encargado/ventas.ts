'use server';

import { updateTag } from 'next/cache';
import type {
    CompraAltaResponse,
    CompraAnularResponse,
    CompraFormData,
} from '@/types/venta';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';

function revalidateVentaTags() {
    updateTag(CACHE_TAGS.ventas);
    updateTag(CACHE_TAGS.dashboard);
}

export async function createVentaAction(
    data: CompraFormData
): Promise<CompraAltaResponse> {
    const session = await requireRole('encargado');
    const result = await serverFetch<CompraAltaResponse>('/compras/alta', {
        method: 'POST',
        token: session.token,
        body: JSON.stringify(data),
    });
    revalidateVentaTags();
    return result;
}

export async function anularVentaAction(
    idCompra: number
): Promise<CompraAnularResponse> {
    const session = await requireRole('encargado');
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
}
