'use server';

import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { parseContract } from '@/api/contract';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    cancelSubscriptionRequestSchema,
    changePlanRequestSchema,
    createSubscriptionRequestSchema,
    subscriptionResponseSchema,
    type CancelSubscriptionRequest,
    type ChangePlanRequest,
    type CreateSubscriptionRequest,
    type SubscriptionResponse,
} from '@/types/domain/billing';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateBilling(): void {
    safeUpdateTags(CACHE_TAGS.billingSubscription);
    safeUpdateTags(CACHE_TAGS.businessCompliance);
}

export async function createSubscriptionAction(
    request: CreateSubscriptionRequest
): Promise<ActionResult<SubscriptionResponse>> {
    const session = await requireCapability('manage_billing', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            createSubscriptionRequestSchema,
            request,
            'creación de suscripción'
        );
        const response = await validatedServerFetch(
            '/mercadopago/suscripciones',
            subscriptionResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateBilling();
        return response;
    });
}

export async function changePlanAction(
    request: ChangePlanRequest
): Promise<ActionResult<SubscriptionResponse>> {
    const session = await requireCapability('manage_billing', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            changePlanRequestSchema,
            request,
            'cambio de plan'
        );
        const response = await validatedServerFetch(
            '/mercadopago/suscripciones/actual/cambiar-plan',
            subscriptionResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateBilling();
        return response;
    });
}

export async function cancelSubscriptionAction(
    request: CancelSubscriptionRequest = {}
): Promise<ActionResult<SubscriptionResponse>> {
    const session = await requireCapability('manage_billing', '/res/dashboard');
    return toActionResult(async () => {
        const payload = parseContract(
            cancelSubscriptionRequestSchema,
            request,
            'cancelación de suscripción'
        );
        const response = await validatedServerFetch(
            '/mercadopago/suscripciones/cancelar',
            subscriptionResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify(payload),
            }
        );
        revalidateBilling();
        return response;
    });
}
