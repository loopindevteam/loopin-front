'use server';

import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    createBusinessUserRequestSchema,
    createBusinessUserResponseSchema,
    updateBusinessUserStatusRequestSchema,
    updateBusinessUserStatusResponseSchema,
    type CreateBusinessUserRequest,
    type CreateBusinessUserResponse,
    type UpdateBusinessUserStatusRequest,
    type UpdateBusinessUserStatusResponse,
} from '@/types/domain/staff';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateStaff(): void {
    safeUpdateTags(CACHE_TAGS.staff);
    safeUpdateTags(CACHE_TAGS.businessCompliance);
}

export async function createBusinessUserAction(
    request: CreateBusinessUserRequest
): Promise<ActionResult<CreateBusinessUserResponse>> {
    const session = await requireCapability('manage_staff', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            createBusinessUserRequestSchema,
            request,
            'alta de usuario de negocio'
        );
        const response = await validatedServerFetch(
            '/usuarios/negocio',
            createBusinessUserResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateStaff();
        return response;
    });
}

export async function updateBusinessUserStatusAction(
    usuId: string,
    request: UpdateBusinessUserStatusRequest
): Promise<ActionResult<UpdateBusinessUserStatusResponse>> {
    const session = await requireCapability('manage_staff', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            updateBusinessUserStatusRequestSchema,
            request,
            'estado de usuario de negocio'
        );
        const response = await validatedServerFetch(
            `/usuarios/negocio/${encodeURIComponent(usuId)}`,
            updateBusinessUserStatusResponseSchema,
            {
                method: 'PATCH',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateStaff();
        return response;
    });
}
