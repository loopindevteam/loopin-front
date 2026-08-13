import { resolveCreatedProductId } from '../resolveCreatedProductId';

describe('resolveCreatedProductId', () => {
    it('returns pro_id when present in data', () => {
        expect(
            resolveCreatedProductId({
                mensaje: 'ok',
                data: { pro_id: 42, pro_est: 12 },
            })
        ).toBe(42);
    });

    it('returns null when data is missing', () => {
        expect(resolveCreatedProductId({ mensaje: 'ok' })).toBeNull();
    });
});
