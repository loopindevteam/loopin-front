import {
    CANJE_CODIGO_NO_ENCONTRADO,
    resolveCanjeValidationError,
} from '@/lib/business/canje/resolveCanjeValidationError';
import { ApiDomainError } from '@/types/api/domain-error';
import { NETWORK_ERROR_MESSAGE } from '@/types/api-error';

const messageOf = (cliente: unknown, promocion: unknown) =>
    resolveCanjeValidationError(cliente, promocion).message;

const notFound = (message: string) =>
    new ApiDomainError({ code: 'NOT_FOUND', status: 404, message, apiCode: 'COUPON_NOT_FOUND' });

describe('resolveCanjeValidationError', () => {
    it('says the code was not found when neither validation finds it', () => {
        expect(
            messageOf(
                notFound('No encontramos ese código para el DNI ingresado.'),
                notFound('Ese código de promoción no existe o ya no está vigente.')
            )
        ).toBe(CANJE_CODIGO_NO_ENCONTRADO);
    });

    it('keeps the DNI message when both validations report it', () => {
        const dni =
            'No hay ningún cliente registrado con ese DNI. Revisá el número o pedile que se registre en Loopin.';

        expect(messageOf(notFound(dni), notFound(dni))).toBe(dni);
    });

    it('prefers a specific reason over not found', () => {
        const inactive = new ApiDomainError({
            code: 'USER_INACTIVE',
            status: 409,
            message: 'El cliente se encuentra dado de baja',
        });

        expect(
            messageOf(notFound('No encontramos ese código.'), inactive)
        ).toBe('El cliente se encuentra dado de baja');
    });

    it('shows the coupon reason when the other validation only says not found', () => {
        const yaCanjeado = new ApiDomainError({
            code: 'CONFLICT',
            status: 409,
            message: 'Este cupón ya se canjeó.',
            apiCode: 'COUPON_ALREADY_REDEEMED',
        });
        const promoNoEncontrada = new ApiDomainError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'No encontramos esa promoción en tu sucursal.',
            apiCode: 'PROMO_NOT_FOUND',
        });

        expect(messageOf(yaCanjeado, promoNoEncontrada)).toBe(
            'Este cupón ya se canjeó.'
        );
    });

    it('treats both typed not-found codes as an unknown code', () => {
        const cupon = new ApiDomainError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'No encontramos ese código para el DNI ingresado.',
            apiCode: 'COUPON_NOT_FOUND',
        });
        const promo = new ApiDomainError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'No encontramos esa promoción en tu sucursal.',
            apiCode: 'PROMO_NOT_FOUND',
        });

        expect(messageOf(cupon, promo)).toBe(CANJE_CODIGO_NO_ENCONTRADO);
    });

    it('shows the DNI message when the client does not exist (404 with its own code)', () => {
        const dni = new ApiDomainError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'No hay ningún cliente registrado con ese DNI.',
            apiCode: 'CLIENT_NOT_FOUND',
        });

        expect(messageOf(dni, dni)).toBe(
            'No hay ningún cliente registrado con ese DNI.'
        );
    });

    it('reports connection problems instead of an invalid code', () => {
        expect(
            messageOf(
                new TypeError('Failed to fetch'),
                new TypeError('Failed to fetch')
            )
        ).toBe(NETWORK_ERROR_MESSAGE);
    });

    it('marks the code field when the reason is about the code', () => {
        expect(
            resolveCanjeValidationError(notFound('No encontramos el código.'), notFound('Tampoco.'))
        ).toEqual({ message: CANJE_CODIGO_NO_ENCONTRADO, field: 'codigo' });

        const vencida = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            status: 409,
            message: 'La promoción está vencida.',
            apiCode: 'PROMO_EXPIRED',
            fieldErrors: { fieldErrors: { codigo: ['La promoción está vencida.'] } },
        });
        expect(resolveCanjeValidationError(notFound('No encontramos el cupón.'), vencida)).toEqual({
            message: 'La promoción está vencida.',
            field: 'codigo',
        });
    });

    it('keeps a reason about the client above the form', () => {
        const dni = new ApiDomainError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'No hay ningún cliente registrado con ese DNI.',
            apiCode: 'CLIENT_NOT_FOUND',
            fieldErrors: { fieldErrors: { dni: ['No hay ningún cliente registrado con ese DNI.'] } },
        });
        expect(resolveCanjeValidationError(dni, dni)).toEqual({
            message: 'No hay ningún cliente registrado con ese DNI.',
            field: null,
        });
    });
});
