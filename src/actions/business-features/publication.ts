'use server';

import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    publicationDecisionRequestSchema,
    publicationMessageResponseSchema,
    publishProductResponseSchema,
    requestBusinessPublicationRequestSchema,
    type PublicationDecisionRequest,
    type PublicationMessageResponse,
    type PublishProductResponse,
    type RequestBusinessPublicationRequest,
} from '@/types/domain/publication';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidatePublication(): void {
    safeUpdateTags(CACHE_TAGS.publicationRequests);
    safeUpdateTags(CACHE_TAGS.productos);
    safeUpdateTags(CACHE_TAGS.sucursales);
    safeUpdateTags(CACHE_TAGS.businessCompliance);
}

export async function publishProductAction(
    productId: number
): Promise<ActionResult<PublishProductResponse>> {
    const session = await requireCapability('manage_publication', '/res/dashboard');
    return toActionResult(async () => {
        const response = await validatedServerFetch(
            `/productos/${productId}/publicar`,
            publishProductResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            }
        );
        revalidatePublication();
        return response;
    });
}

export async function requestBusinessPublicationAction(
    request: RequestBusinessPublicationRequest
): Promise<ActionResult<PublicationMessageResponse>> {
    const session = await requireCapability('manage_publication', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            requestBusinessPublicationRequestSchema,
            request,
            'solicitud de publicación'
        );
        const response = await validatedServerFetch(
            '/solicitud_publicacion',
            publicationMessageResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidatePublication();
        return response;
    });
}

export async function approvePublicationAction(
    requestId: number,
    request: PublicationDecisionRequest
): Promise<ActionResult<PublicationMessageResponse>> {
    const session = await requireCapability('moderate_publication', '/login');
    return toActionResult(async () => {
        const payload = parseContract(
            publicationDecisionRequestSchema,
            request,
            'aprobación de publicación'
        );
        const response = await validatedServerFetch(
            `/solicitud_publicacion/${requestId}/aprobar`,
            publicationMessageResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidatePublication();
        return response;
    });
}

export async function rejectPublicationAction(
    requestId: number,
    request: PublicationDecisionRequest
): Promise<ActionResult<PublicationMessageResponse>> {
    const session = await requireCapability('moderate_publication', '/login');
    return toActionResult(async () => {
        const payload = parseContract(
            publicationDecisionRequestSchema,
            request,
            'rechazo de publicación'
        );
        const response = await validatedServerFetch(
            `/solicitud_publicacion/${requestId}/rechazar`,
            publicationMessageResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidatePublication();
        return response;
    });
}
