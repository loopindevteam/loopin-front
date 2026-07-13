import {
    findStaffLimitUsage,
    resolveStaffLimitGate,
    STAFF_PLAN_CTA_HREF,
} from '@/lib/business/staff';

describe('resolveStaffLimitGate', () => {
    it('allows creation when staff limit is missing', () => {
        expect(resolveStaffLimitGate(undefined)).toEqual({
            canCreate: true,
            reason: null,
            ctaHref: null,
            ctaLabel: null,
        });
    });

    it('blocks when staff is not included in plan', () => {
        const gate = resolveStaffLimitGate({
            code: 'usuarios_staff_max',
            label: 'Usuarios del equipo',
            usage: 0,
            max: 0,
            status: 'not_included',
        });

        expect(gate.canCreate).toBe(false);
        expect(gate.ctaHref).toBe(STAFF_PLAN_CTA_HREF);
    });

    it('blocks when staff limit is exceeded', () => {
        const gate = resolveStaffLimitGate({
            code: 'usuarios_staff_max',
            label: 'Usuarios del equipo',
            usage: 3,
            max: 2,
            status: 'exceeded',
        });

        expect(gate.canCreate).toBe(false);
        expect(gate.reason).toMatch(/límite/i);
    });

    it('warns but allows at limit', () => {
        const gate = resolveStaffLimitGate({
            code: 'usuarios_staff_max',
            label: 'Usuarios del equipo',
            usage: 2,
            max: 2,
            status: 'warning',
        });

        expect(gate.canCreate).toBe(true);
        expect(gate.reason).toMatch(/cerca del límite/i);
        expect(gate.ctaHref).toBe(STAFF_PLAN_CTA_HREF);
    });

    it('finds staff usage from limit list', () => {
        const item = findStaffLimitUsage([
            {
                code: 'compras_mes_max',
                label: 'Ventas',
                usage: 1,
                max: 10,
                status: 'ok',
            },
            {
                code: 'usuarios_staff_max',
                label: 'Equipo',
                usage: 1,
                max: 3,
                status: 'ok',
            },
        ]);

        expect(item?.code).toBe('usuarios_staff_max');
    });
});
