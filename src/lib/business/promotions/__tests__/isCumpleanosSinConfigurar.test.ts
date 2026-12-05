import { ApiDomainError } from '@/types/api/domain-error';
import { isCumpleanosSinConfigurar } from '../isCumpleanosSinConfigurar';

const notFound = (apiCode: string | null) =>
    new ApiDomainError({ code: 'NOT_FOUND', status: 404, message: 'x', apiCode });

describe('isCumpleanosSinConfigurar', () => {
    it('is an empty state when the product or the coupon is missing', () => {
        expect(isCumpleanosSinConfigurar(notFound('BIRTHDAY_PRODUCT_MISSING'))).toBe(true);
        expect(isCumpleanosSinConfigurar(notFound('BIRTHDAY_PROMO_MISSING'))).toBe(true);
    });

    it('keeps the plain 404 of a back without its own code as an empty state', () => {
        expect(isCumpleanosSinConfigurar(notFound(null))).toBe(true);
        expect(isCumpleanosSinConfigurar(notFound('NOT_FOUND'))).toBe(true);
    });

    it('treats another typed 404 as an error', () => {
        expect(isCumpleanosSinConfigurar(notFound('ENCARGADO_SETUP_PENDING'))).toBe(false);
    });

    it('treats a duplicated birthday product as an error', () => {
        const conflict = new ApiDomainError({
            code: 'CONFLICT',
            status: 409,
            message: 'Tu sucursal tiene más de un producto de cumpleaños.',
            apiCode: 'CONFLICT',
        });
        expect(isCumpleanosSinConfigurar(conflict)).toBe(false);
    });
});
