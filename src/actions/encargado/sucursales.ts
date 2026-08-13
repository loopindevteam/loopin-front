'use server';

import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { getServerApiBaseUrl } from '@/lib/server/api/apiBaseUrl';
import { requireCapability, requireRole } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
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
    safeUpdateTags(
        CACHE_TAGS.sucursales,
        CACHE_TAGS.sucursalesCliente,
        CACHE_TAGS.businessCompliance
    );
}

export async function updateSucursalPhotoAction(
    formData: FormData
): Promise<ActionResult<{ mensaje: string; suc_url_foto: string }>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const response = await fetch(`${getServerApiBaseUrl()}/sucursales/foto`, {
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
        safeUpdateTags(CACHE_TAGS.productos);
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
        safeUpdateTags(CACHE_TAGS.staff);
        return response;
    });
}
