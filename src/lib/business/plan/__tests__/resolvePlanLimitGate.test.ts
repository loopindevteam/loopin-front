import { resolvePlanLimitGate } from '../resolvePlanLimitGate';

describe('resolvePlanLimitGate', () => {
    it('allows when limit is undefined', () => {
        expect(resolvePlanLimitGate(undefined).canProceed).toBe(true);
    });

    it('blocks when not included', () => {
        const gate = resolvePlanLimitGate({
            code: 'productos_publicados_max',
            label: 'Productos publicados',
            usage: 0,
            max: 0,
            status: 'not_included',
        });
        expect(gate.canProceed).toBe(false);
        expect(gate.reason).toContain('no incluye');
    });

    it('blocks when exceeded', () => {
        const gate = resolvePlanLimitGate({
            code: 'compras_mes_max',
            label: 'Ventas por mes',
            usage: 101,
            max: 100,
            status: 'exceeded',
        });
        expect(gate.canProceed).toBe(false);
    });

    it('blocks when at limit', () => {
        const gate = resolvePlanLimitGate({
            code: 'productos_cumpleanios_max',
            label: 'Producto de cumpleaños',
            usage: 1,
            max: 1,
            status: 'at_limit',
        });
        expect(gate.canProceed).toBe(false);
        expect(gate.reason).toContain('Alcanzaste el límite');
    });

    it('warns but allows when near limit', () => {
        const gate = resolvePlanLimitGate({
            code: 'usuarios_staff_max',
            label: 'Usuarios del equipo',
            usage: 8,
            max: 10,
            status: 'warning',
        });
        expect(gate.canProceed).toBe(true);
        expect(gate.reason).toContain('cerca del límite');
    });
});
