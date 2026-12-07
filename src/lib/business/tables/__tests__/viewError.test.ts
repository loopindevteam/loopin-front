import { canjeViewError, cuponViewError } from '../viewError';

describe('cuponViewError', () => {
    const errors = { promocionales: 'Falló promociones.', puntos: 'Falló puntos.' };

    it('shows only the error of the active view', () => {
        expect(cuponViewError('promocional', { puntos: 'Falló puntos.' })).toBeNull();
        expect(cuponViewError('puntos', { promocionales: 'Falló promociones.' })).toBeNull();
        expect(cuponViewError('puntos', errors)).toBe('Falló puntos.');
    });

    it('shows either error in the combined view', () => {
        expect(cuponViewError('todos', errors)).toBe('Falló promociones.');
        expect(cuponViewError('todos', { puntos: 'Falló puntos.' })).toBe('Falló puntos.');
        expect(cuponViewError('todos', {})).toBeNull();
    });
});

describe('canjeViewError', () => {
    it('ignores the error left by a disabled query of another view', () => {
        expect(canjeViewError('promocion', { puntos: 'Falló puntos.' })).toBeNull();
        expect(canjeViewError('puntos', { puntos: 'Falló puntos.' })).toBe('Falló puntos.');
    });
});
