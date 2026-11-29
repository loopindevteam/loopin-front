import {
    CANJE_CODIGO_NO_ENCONTRADO,
    resolveCanjeValidationError,
} from '@/lib/business/canje/resolveCanjeValidationError';
import { ApiDomainError } from '@/types/api/domain-error';
import { NETWORK_ERROR_MESSAGE } from '@/types/api-error';

const notFound = (message: string) =>
    new ApiDomainError({ code: 'NOT_FOUND', status: 404, message });

describe('resolveCanjeValidationError', () => {
    it('says the code was not found when neither validation finds it', () => {
        expect(
            resolveCanjeValidationError(
                notFound('No encontramos ese código para el DNI ingresado.'),
                notFound('Ese código de promoción no existe o ya no está vigente.')
            )
        ).toBe(CANJE_CODIGO_NO_ENCONTRADO);
    });

    it('keeps the DNI message when both validations report it', () => {
        const dni =
            'No hay ningún cliente registrado con ese DNI. Revisá el número o pedile que se registre en Loopin.';

        expect(resolveCanjeValidationError(notFound(dni), notFound(dni))).toBe(dni);
    });

    it('prefers a specific reason over not found', () => {
        const inactive = new ApiDomainError({
            code: 'USER_INACTIVE',
            status: 409,
            message: 'El cliente se encuentra dado de baja',
        });

        expect(
            resolveCanjeValidationError(notFound('No encontramos ese código.'), inactive)
        ).toBe('El cliente se encuentra dado de baja');
    });

    it('reports connection problems instead of an invalid code', () => {
        expect(
            resolveCanjeValidationError(
                new TypeError('Failed to fetch'),
                new TypeError('Failed to fetch')
            )
        ).toBe(NETWORK_ERROR_MESSAGE);
    });
});
