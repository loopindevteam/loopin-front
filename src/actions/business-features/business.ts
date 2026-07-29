'use server';

import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireAuth, requireRole } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    businessGenerationRequestSchema,
    businessGenerationResponseSchema,
    managerRegistrationRequestSchema,
    managerRegistrationResponseSchema,
    type BusinessGenerationRequest,
    type BusinessGenerationResponse,
    type ManagerRegistrationRequest,
    type ManagerRegistrationResponse,
} from '@/types/domain/business';
import { parseContract } from '@/api/contract';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

export async function registerManagerAction(
    request: ManagerRegistrationRequest
): Promise<ActionResult<ManagerRegistrationResponse>> {
    const session = await requireAuth();
    return toActionResult(async () => {
        const payload = parseContract(
            managerRegistrationRequestSchema,
            request,
            'registro de encargado'
        );
        const response = await validatedServerFetch(
            '/usuarios/encargado',
            managerRegistrationResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        safeUpdateTags(CACHE_TAGS.businessContext);
        return response;
    });
}

export async function generateBusinessAction(
    request: BusinessGenerationRequest
): Promise<ActionResult<BusinessGenerationResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const payload = parseContract(
            businessGenerationRequestSchema,
            request,
            'generación de negocio'
        );
        const response = await validatedServerFetch(
            '/sucursales/generar',
            businessGenerationResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        safeUpdateTags(CACHE_TAGS.businessContext);
        safeUpdateTags(CACHE_TAGS.sucursales);
        return response;
    });
}
