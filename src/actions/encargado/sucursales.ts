'use server';

import { updateTag } from 'next/cache';
import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability, requireRole } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    encargadoProfileUpdateRequestSchema,
    encargadoProfileUpdateResponseSchema,
    sucursalUpdateRequestSchema,
    sucursalUpdateResponseSchema,
    type EncargadoProfileUpdateRequest,
    type EncargadoProfileUpdateResponse,
    type SucursalUpdateRequest,
    type SucursalUpdateResponse,
} from '@/types/domain/commerce';
import { toActionResult, type ActionResult } from '@/types/api/action-result';
import { throwMultipartHttpError } from '@/lib/server/api/throwMultipartHttpError';

function revalidateCommerce(): void {
    updateTag(CACHE_TAGS.sucursales);
    updateTag(CACHE_TAGS.sucursalesCliente);
    updateTag(CACHE_TAGS.businessCompliance);
}

export async function updateSucursalPhotoAction(
    formData: FormData
): Promise<ActionResult<{ mensaje: string; suc_url_foto: string }>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';
        const response = await fetch(`${API_BASE}/sucursales/foto`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${session.token}`,
            },
            body: formData,
        });

        if (!response.ok) {
            await throwMultipartHttpError(response);
        }

        revalidateCommerce();
        return response.json();
    });
}

export async function updateSucursalAction(
    request: SucursalUpdateRequest
): Promise<ActionResult<SucursalUpdateResponse>> {
    const session = await requireCapability('manage_business', '/res/config');
    return toActionResult(async () => {
        const payload = parseContract(
            sucursalUpdateRequestSchema,
            request,
            'actualización de sucursal'
        );
        const response = await validatedServerFetch(
            '/sucursales',
            sucursalUpdateResponseSchema,
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateCommerce();
        updateTag(CACHE_TAGS.productos);
        return response;
    });
}

export async function updateEncargadoProfileAction(
    request: EncargadoProfileUpdateRequest
): Promise<ActionResult<EncargadoProfileUpdateResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const payload = parseContract(
            encargadoProfileUpdateRequestSchema,
            request,
            'actualización de perfil'
        );
        const response = await validatedServerFetch(
            '/usuarios/cliente',
            encargadoProfileUpdateResponseSchema,
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        updateTag(CACHE_TAGS.staff);
        return response;
    });
}
