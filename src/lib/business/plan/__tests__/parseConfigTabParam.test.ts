import { parseConfigTabParam } from '../parseConfigTabParam';

describe('parseConfigTabParam', () => {
    it('defaults to negocio', () => {
        expect(parseConfigTabParam(undefined)).toBe('negocio');
        expect(parseConfigTabParam(null)).toBe('negocio');
        expect(parseConfigTabParam('invalid')).toBe('negocio');
    });

    it('accepts valid tabs', () => {
        expect(parseConfigTabParam('perfil')).toBe('perfil');
        expect(parseConfigTabParam('planes')).toBe('planes');
        expect(parseConfigTabParam('negocio')).toBe('negocio');
    });
});
