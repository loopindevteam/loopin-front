import { deriveLimitUsage } from '../deriveLimitUsage';

describe('deriveLimitUsage', () => {
    const limits = {
        productos_publicados_max: 10,
        compras_mes_max: 0,
        usuarios_staff_max: null,
    };

    it('marks ok usage below threshold', () => {
        const result = deriveLimitUsage(limits, { productos_publicados_max: 5 });
        const productos = result.find((item) => item.code === 'productos_publicados_max');
        expect(productos?.status).toBe('ok');
    });

    it('marks warning at 80% threshold', () => {
        const result = deriveLimitUsage(limits, { productos_publicados_max: 8 });
        const productos = result.find((item) => item.code === 'productos_publicados_max');
        expect(productos?.status).toBe('warning');
    });

    it('marks at_limit when usage equals max', () => {
        const result = deriveLimitUsage(limits, { productos_publicados_max: 10 });
        const productos = result.find((item) => item.code === 'productos_publicados_max');
        expect(productos?.status).toBe('at_limit');
    });

    it('marks exceeded when usage is over max', () => {
        const result = deriveLimitUsage(limits, { productos_publicados_max: 12 });
        const productos = result.find((item) => item.code === 'productos_publicados_max');
        expect(productos?.status).toBe('exceeded');
    });

    it('marks unlimited and not_included correctly', () => {
        const result = deriveLimitUsage(limits, {});
        expect(result.find((item) => item.code === 'usuarios_staff_max')?.status).toBe('unlimited');
        expect(result.find((item) => item.code === 'compras_mes_max')?.status).toBe('not_included');
    });
});
