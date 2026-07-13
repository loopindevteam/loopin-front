'use server';

import { updateTag } from 'next/cache';
import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    createBusinessUserRequestSchema,
    createBusinessUserResponseSchema,
    type CreateBusinessUserRequest,
    type CreateBusinessUserResponse,
} from '@/types/domain/staff';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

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
        updateTag(CACHE_TAGS.staff);
        updateTag(CACHE_TAGS.businessCompliance);
        return response;
    });
}
