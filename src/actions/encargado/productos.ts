'use server';

import { parseContract } from '@/api/contract';
import type { Product, ProductoFormData } from '@/types/product';
import {
    createProductResponseSchema,
    type CreateProductResponse,
} from '@/types/domain/product';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { throwMultipartHttpError } from '@/lib/server/api/throwMultipartHttpError';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateProductoTags() {
    safeUpdateTags(CACHE_TAGS.productos, CACHE_TAGS.dashboard);
}

export async function deleteProductoAction(
    id: number
): Promise<ActionResult<void>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        await serverFetch(`/productos/${id}`, {
            method: 'DELETE',
            token: session.token,
        });
        revalidateProductoTags();
    });
}

export async function createProductoAction(
    formData: FormData
): Promise<ActionResult<CreateProductResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';
        const response = await fetch(`${API_BASE}/productos`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${session.token}`,
            },
            body: formData,
        });

        if (!response.ok) {
            await throwMultipartHttpError(response);
        }

        revalidateProductoTags();
        const body = await response.json();
        return parseContract(
            createProductResponseSchema,
            body,
            'POST /productos'
        );
    });
}

export async function updateProductoPhotoAction(
    id: number,
    formData: FormData
): Promise<ActionResult<{ mensaje: string }>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';
        const params = new URLSearchParams({ id: id.toString() });
        const response = await fetch(`${API_BASE}/productos/foto?${params}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${session.token}`,
            },
            body: formData,
        });

        if (!response.ok) {
            await throwMultipartHttpError(response);
        }

        revalidateProductoTags();
        return response.json();
    });
}

export async function updateProductoDataAction(
    id: number,
    data: ProductoFormData
): Promise<ActionResult<{ producto: Product; mensaje: string }>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<{ producto: Product; mensaje: string }>(
            `/productos/${id}`,
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateProductoTags();
        return result;
    });
}
