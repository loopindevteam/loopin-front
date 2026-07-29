import {
    adminFiltrosResponseSchema,
    adminResumenResponseSchema,
    adminScopeFiltersSchema,
    adminBillingSuscripcionesQuerySchema,
} from '@/types/domain/adminAnalytics';
import {
    adminFiltersToSearchParams,
    formatAdminMetric,
    groupByCurrency,
    parseAdminFiltersFromSearchParams,
    toAdminScopeQuery,
} from '@/lib/business/adminAnalytics';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';

const sampleMeta = {
    generated_at: '2026-07-29T12:00:00-03:00',
    timezone: 'America/Argentina/Buenos_Aires',
    fecha_desde: '2026-06-29',
    fecha_hasta: '2026-07-29',
    granularidad: null,
    filtros_aplicados: {},
    metric_scopes: {},
    pagination: null,
};

describe('adminAnalytics contracts', () => {
    it('parses resumen envelope with empty alert items', () => {
        const result = adminResumenResponseSchema.parse({
            mensaje: 'ok',
            meta: sampleMeta,
            data: {
                uso: {
                    compras: { compras_confirmadas: 0, monto_registrado: '0.00' },
                    anulaciones: {},
                    alcance: {},
                },
                fidelizacion: {
                    canjes: { canjes_totales: 0 },
                    economia_puntos: {},
                    saldos_actuales: {},
                },
                crecimiento: {
                    estado_sucursales: { sucursales_activas: 0 },
                    ultimo_acceso: [],
                },
                monetizacion: {
                    billing: {},
                    suscripciones_por_estado_plan: [],
                    pagos_aprobados: [],
                    pagos_por_estado: [],
                    mrr: [],
                    alertas: {
                        gracia_proxima: { total: 0, items: [] },
                        checkout_antiguo: { total: 0, items: [] },
                        proximos_cobros: { total: 0, items: [] },
                    },
                },
                operaciones: {
                    publicaciones: {},
                    webhooks_periodo: {},
                    webhooks_backlog: {},
                    sucursales_suspendidas: { total: 0, items: [] },
                    anomalias: {},
                },
            },
        });

        expect(result.data.monetizacion.alertas.gracia_proxima.items).toEqual([]);
        expect(result.data.monetizacion.mrr).toEqual([]);
    });

    it('parses filtros with empty sucursales when no neg_id', () => {
        const result = adminFiltrosResponseSchema.parse({
            mensaje: 'ok',
            meta: sampleMeta,
            data: {
                negocios: [{ neg_id: 1, neg_nom: 'Demo', neg_activo: true }],
                sucursales: [],
                planes: [],
                roles: [{ tip_id: 1, tip_nom: 'Cliente' }],
                estados_suscripcion: ['active'],
                estados_pago: ['approved'],
                estados_billing: ['ok', 'suspended'],
                tipos_canje: ['promocion'],
                tipos_solicitud: [{ id: 1, nombre: 'comercio' }],
            },
        });

        expect(result.data.sucursales).toEqual([]);
        expect(result.data.negocios[0].neg_id).toBe(1);
    });

    it('rejects suc_id without neg_id', () => {
        const parsed = adminScopeFiltersSchema.safeParse({ suc_id: 9 });
        expect(parsed.success).toBe(false);
    });

    it('rejects incomplete subscription cursor pair', () => {
        const parsed = adminBillingSuscripcionesQuerySchema.safeParse({
            cursor_created_at: '2026-01-01T00:00:00Z',
        });
        expect(parsed.success).toBe(false);
    });
});

describe('adminAnalytics helpers', () => {
    it('drops orphan suc_id from search params', () => {
        const params = new URLSearchParams('suc_id=3&fecha_desde=2026-01-01');
        const filters = parseAdminFiltersFromSearchParams(params);
        expect(filters.suc_id).toBeUndefined();
        expect(filters.fecha_desde).toBe('2026-01-01');
    });

    it('serializes filters and builds scope query', () => {
        const search = adminFiltersToSearchParams({
            neg_id: 10,
            suc_id: 2,
            fecha_hasta: '2026-07-01',
        });
        expect(search.get('neg_id')).toBe('10');
        expect(search.get('suc_id')).toBe('2');
        expect(toAdminScopeQuery({ neg_id: 10, suc_id: 2 })).toEqual({
            neg_id: 10,
            suc_id: 2,
        });
    });

    it('formats metrics and groups by currency without mixing', () => {
        expect(formatAdminMetric(12.5)).toContain('12');
        expect(formatAdminMetric(true)).toBe('Sí');
        const groups = groupByCurrency([
            { currency_id: 'ARS', amount: '10' },
            { currency_id: 'USD', amount: '2' },
            { currency_id: 'ARS', amount: '5' },
        ]);
        expect(groups.get('ARS')).toHaveLength(2);
        expect(groups.get('USD')).toHaveLength(1);
    });
});

describe('adminQueryKeys', () => {
    it('keeps stable hierarchical keys', () => {
        expect(adminQueryKeys.dashboard.resumen({ neg_id: 1 })).toEqual([
            'admin',
            'dashboard',
            'resumen',
            { neg_id: 1 },
        ]);
        expect(adminQueryKeys.billing.suscripcionDetalle(42)).toEqual([
            'admin',
            'billing',
            'suscripciones',
            42,
        ]);
    });
});
