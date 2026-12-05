import { ApiDomainError } from '@/types/api/domain-error';
import { resolveVentaError, VENTA_ERROR_FALLBACK } from '../resolveVentaError';

describe('resolveVentaError', () => {
    it('marks the ticket field when the ticket is already registered', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            status: 400,
            message: 'Ya registraste una venta con ese número de ticket en esta sucursal. Revisá el número.',
            apiCode: 'TICKET_ALREADY_REGISTERED',
        });

        expect(resolveVentaError(error)).toEqual({
            message: 'Ya registraste una venta con ese número de ticket en esta sucursal. Revisá el número.',
            field: 'com_nro_ticket',
        });
    });

    it('shows the back message for other reasons, without a field', () => {
        const error = new ApiDomainError({
            code: 'CARD_INACTIVE',
            status: 409,
            message: 'La tarjeta del cliente está inactiva en esta sucursal.',
            apiCode: 'CARD_INACTIVE',
        });

        expect(resolveVentaError(error)).toEqual({
            message: 'La tarjeta del cliente está inactiva en esta sucursal.',
        });
    });

    it('keeps the old duplicate text as a plain message when the back sends no code', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            status: 400,
            message: 'Ya existe una compra con ese numero de ticket en esta sucursal',
            apiCode: 'BAD_REQUEST',
        });

        expect(resolveVentaError(error)).toEqual({
            message: 'Ya existe una compra con ese numero de ticket en esta sucursal',
        });
    });

    it('falls back to a generic message for unknown errors', () => {
        expect(resolveVentaError(undefined).message).toBe(VENTA_ERROR_FALLBACK);
    });
});
