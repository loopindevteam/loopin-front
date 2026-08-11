import { mapComplianceLimitUsage } from '../mapComplianceLimitUsage';

describe('mapComplianceLimitUsage', () => {
    it('maps exceeded API status to exceeded UI status', () => {
        const [item] = mapComplianceLimitUsage([
            {
                limite_codigo: 'productos_publicados_max',
                limite_valor: 3,
                uso_actual: 5,
                disponible: 0,
                status: 'exceeded',
            },
        ]);

        expect(item.status).toBe('exceeded');
        expect(item.usage).toBe(5);
        expect(item.max).toBe(3);
        expect(item.disponible).toBe(0);
    });

    it('maps at_limit to at_limit', () => {
        const [item] = mapComplianceLimitUsage([
            {
                limite_codigo: 'compras_mes_max',
                limite_valor: 10,
                uso_actual: 10,
                disponible: 0,
                status: 'at_limit',
            },
        ]);

        expect(item.status).toBe('at_limit');
    });

    it('maps productos_cumpleanios_max at_limit as at_limit (not warning)', () => {
        const [item] = mapComplianceLimitUsage([
            {
                limite_codigo: 'productos_cumpleanios_max',
                limite_valor: 1,
                uso_actual: 1,
                disponible: 0,
                status: 'at_limit',
            },
        ]);

        expect(item.status).toBe('at_limit');
    });

    it('maps available near threshold to warning', () => {
        const [item] = mapComplianceLimitUsage([
            {
                limite_codigo: 'cupones_puntos_activos_max',
                limite_valor: 10,
                uso_actual: 8,
                disponible: 2,
                status: 'available',
            },
        ]);

        expect(item.status).toBe('warning');
    });

    it('maps unlimited and not_allowed', () => {
        const result = mapComplianceLimitUsage([
            {
                limite_codigo: 'compras_mes_max',
                limite_valor: null,
                uso_actual: 12,
                disponible: null,
                status: 'unlimited',
            },
            {
                limite_codigo: 'usuarios_staff_max',
                limite_valor: 0,
                uso_actual: 0,
                disponible: 0,
                status: 'not_allowed',
            },
        ]);

        expect(result[0].status).toBe('unlimited');
        expect(result[1].status).toBe('not_included');
    });
});
