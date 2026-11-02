import {
    billingPlansResponseSchema,
    subscriptionResponseSchema,
} from '@/types/domain/billing';
import { complianceResponseSchema } from '@/types/domain/compliance';
import { createBusinessUserRequestSchema } from '@/types/domain/staff';

describe('business feature contracts', () => {
    it('normalizes billing money values to numbers', () => {
        const result = billingPlansResponseSchema.parse({
            planes: [{
                pla_id: 2,
                pla_codigo: 'loopin_plan_inicial',
                pla_nombre: 'Inicial',
                pla_descripcion: null,
                pla_precio: '1000.00',
                pla_moneda: 'ARS',
                pla_frecuencia: 1,
                pla_frecuencia_tipo: 'months',
                limites: {
                    productos_publicados_max: 5,
                    compras_mes_max: null,
                },
            }],
            mensaje: 'ok',
        });

        expect(result.planes[0].pla_precio).toBe(1000);
        expect(result.planes[0].limites.productos_publicados_max).toBe(5);
        expect(result.planes[0].limites.compras_mes_max).toBeNull();
    });

    it('rejects unknown response fields', () => {
        expect(() => subscriptionResponseSchema.parse({
            suscripcion: {
                sus_id: null,
                neg_id: 1,
                suc_id: 1,
                status: 'none',
                mp_status: null,
                plan: null,
                pla_codigo: null,
                amount: null,
                currency: null,
                next_payment_date: null,
                last_payment_date: null,
                grace_until: null,
                cancelled_at: null,
                has_access: false,
                unexpected: true,
            },
            mensaje: 'ok',
        })).toThrow();
    });

    it('accepts a scheduled downgrade with exceeded limits', () => {
        const result = subscriptionResponseSchema.parse({
            suscripcion: {
                sus_id: 42,
                neg_id: 1,
                suc_id: 1,
                status: 'active',
                mp_status: 'authorized',
                plan: 'Experto',
                pla_codigo: 'loopin_plan_experto',
                amount: '15000.00',
                currency: 'ARS',
                next_payment_date: '2026-11-22T19:20:12',
                last_payment_date: null,
                grace_until: null,
                cancelled_at: null,
                has_access: true,
                cambio_plan_pendiente: {
                    tipo: 'downgrade',
                    pla_codigo_desde: 'loopin_plan_experto',
                    plan_desde: 'Experto',
                    pla_codigo: 'loopin_plan_inicial',
                    plan: 'Inicial',
                    monto: 15000,
                    currency: 'ARS',
                    efectivo_desde: '2026-11-22T19:20:12',
                    solicitado_at: '2026-11-05T10:00:00',
                    limites_excedidos: [{
                        limite_codigo: 'compras_mes_max',
                        limite_valor: 50,
                        uso_actual: 120,
                        exceso: 70,
                    }],
                },
            },
            mensaje: 'ok',
        });

        expect(result.suscripcion.cambio_plan_pendiente?.tipo).toBe('downgrade');
        expect(result.suscripcion.cambio_plan_pendiente?.monto).toBe(15000);
    });

    it('accepts subscriptions from a backend without plan changes', () => {
        const result = subscriptionResponseSchema.parse({
            suscripcion: {
                sus_id: null,
                neg_id: 1,
                suc_id: 1,
                status: 'none',
                mp_status: null,
                plan: null,
                pla_codigo: null,
                amount: null,
                currency: null,
                next_payment_date: null,
                last_payment_date: null,
                grace_until: null,
                cancelled_at: null,
                has_access: false,
            },
            mensaje: 'ok',
        });

        expect(result.suscripcion.cambio_plan_pendiente).toBeUndefined();
    });

    it('validates business staff password and role', () => {
        expect(() => createBusinessUserRequestSchema.parse({
            usu_username: 'caja',
            usu_mail: 'caja@example.com',
            usu_password: 'weak',
            tip_id: 1,
            es_nom: 'Caja',
            es_ape: 'Uno',
        })).toThrow();
    });

    it('accepts compliant free-plan response', () => {
        const result = complianceResponseSchema.parse({
            mensaje: 'ok',
            data: {
                neg_id: 1,
                suc_id: 1,
                has_access: false,
                is_compliant: true,
                suc_billing_status: 'ok',
                plan: {
                    pla_id: 1,
                    pla_codigo: 'loopin_plan_gratis',
                    pla_nombre: 'Gratis',
                    source: 'free_plan',
                    sus_id: null,
                },
                limites_excedidos: [],
                limites_uso: [
                    {
                        limite_codigo: 'productos_publicados_max',
                        limite_valor: 3,
                        uso_actual: 2,
                        disponible: 1,
                        status: 'available',
                    },
                ],
            },
        });
        expect(result.data.is_compliant).toBe(true);
    });
});
