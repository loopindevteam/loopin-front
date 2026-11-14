import type { ApiTransport } from '@/api/transport';
import { BillingApi } from '@/api/endpoints/billing';
import { BusinessApi } from '@/api/endpoints/business';
import { PublicationApi } from '@/api/endpoints/publication';

jest.mock('@/auth/firebase', () => ({
    auth: {
        authStateReady: jest.fn(),
        currentUser: null,
    },
}));

function createTransport(response: unknown) {
    const transport: jest.Mocked<ApiTransport> = {
        get: jest.fn().mockResolvedValue(response),
        post: jest.fn().mockResolvedValue(response),
        put: jest.fn().mockResolvedValue(response),
        patch: jest.fn().mockResolvedValue(response),
        delete: jest.fn().mockResolvedValue(response),
    };
    return transport;
}

describe('business feature endpoint clients', () => {
    it('starts a subscription without sending business ids', async () => {
        const response = {
            suscripcion: {
                sus_id: 4,
                neg_id: 10,
                suc_id: 1,
                status: 'pending_checkout',
                mp_status: 'pending',
                plan: 'Inicial',
                pla_codigo: 'loopin_plan_inicial',
                amount: '1000.00',
                currency: 'ARS',
                init_point: 'https://www.mercadopago.com/checkout',
                next_payment_date: null,
                last_payment_date: null,
                current_period_start: null,
                current_period_end: null,
                grace_until: null,
                cancelled_at: null,
                cancel_reason: null,
                has_access: false,
            },
            mensaje: 'ok',
        };
        const transport = createTransport(response);
        const api = new BillingApi(transport);

        await api.createSubscription({
            pla_codigo: 'loopin_plan_inicial',
            payer_email: 'PAYER@example.com',
        });

        expect(transport.post).toHaveBeenCalledWith(
            '/mercadopago/suscripciones',
            {
                pla_codigo: 'loopin_plan_inicial',
                payer_email: 'payer@example.com',
            }
        );
    });

    it('always sends a JSON object when cancelling without reason', async () => {
        const response = {
            suscripcion: {
                sus_id: 4,
                neg_id: 10,
                suc_id: 1,
                status: 'cancelled',
                mp_status: 'cancelled',
                plan: 'Inicial',
                pla_codigo: 'loopin_plan_inicial',
                amount: 1000,
                currency: 'ARS',
                next_payment_date: null,
                last_payment_date: null,
                current_period_start: null,
                current_period_end: null,
                grace_until: null,
                cancelled_at: '2026-06-25T15:00:00-03:00',
                cancel_reason: null,
                has_access: false,
            },
            mensaje: 'ok',
        };
        const transport = createTransport(response);
        await new BillingApi(transport).cancelSubscription();
        expect(transport.post).toHaveBeenCalledWith(
            '/mercadopago/suscripciones/cancelar',
            {}
        );
    });

    it('uses the authenticated business context endpoint', async () => {
        const response = {
            encargado: {
                neg_id: 10,
                suc_id: 1,
                es_nom: 'Ada',
                es_ape: 'Lovelace',
                es_id: 2,
            },
            mensaje: 'ok',
        };
        const transport = createTransport(response);
        await new BusinessApi(transport).getContext();
        expect(transport.get).toHaveBeenCalledWith('/encargado_sucursal');
    });

    it('uses the dedicated product publication endpoint', async () => {
        const response = {
            mensaje: 'ok',
            data: { pro_id: 8, pro_est: 10, id_sol_pub: 15 },
        };
        const transport = createTransport(response);
        await new PublicationApi(transport).publishProduct(8);
        expect(transport.post).toHaveBeenCalledWith('/productos/8/publicar', {});
    });
});
