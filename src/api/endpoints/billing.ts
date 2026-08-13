import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    billingPlansResponseSchema,
    cancelSubscriptionRequestSchema,
    createSubscriptionRequestSchema,
    subscriptionResponseSchema,
    subscriptionSyncResponseSchema,
    type BillingPlansResponse,
    type CancelSubscriptionRequest,
    type CreateSubscriptionRequest,
    type SubscriptionResponse,
    type SubscriptionSyncResponse,
} from '@/types/domain/billing';

export class BillingApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getPlans(): Promise<BillingPlansResponse> {
        return parseContract(
            billingPlansResponseSchema,
            await this.api.get('/mercadopago/planes'),
            'GET /mercadopago/planes'
        );
    }

    async createSubscription(
        request: CreateSubscriptionRequest
    ): Promise<SubscriptionResponse> {
        const payload = parseContract(
            createSubscriptionRequestSchema,
            request,
            'creación de suscripción'
        );
        return parseContract(
            subscriptionResponseSchema,
            await this.api.post('/mercadopago/suscripciones', payload),
            'POST /mercadopago/suscripciones'
        );
    }

    async getCurrentSubscription(): Promise<SubscriptionResponse> {
        return parseContract(
            subscriptionResponseSchema,
            await this.api.get('/mercadopago/suscripciones/actual'),
            'GET /mercadopago/suscripciones/actual'
        );
    }

    async syncCurrentSubscription(): Promise<SubscriptionSyncResponse> {
        return parseContract(
            subscriptionSyncResponseSchema,
            await this.api.post('/mercadopago/suscripciones/actual/sync', {}),
            'POST /mercadopago/suscripciones/actual/sync'
        );
    }

    async cancelSubscription(
        request: CancelSubscriptionRequest = {}
    ): Promise<SubscriptionResponse> {
        const payload = parseContract(
            cancelSubscriptionRequestSchema,
            request,
            'cancelación de suscripción'
        );
        return parseContract(
            subscriptionResponseSchema,
            await this.api.post('/mercadopago/suscripciones/cancelar', payload),
            'POST /mercadopago/suscripciones/cancelar'
        );
    }
}
