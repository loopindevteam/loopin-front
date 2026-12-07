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
            fields: [
                {
                    field: 'com_nro_ticket',
                    message: 'Ya registraste una venta con ese número de ticket en esta sucursal. Revisá el número.',
                },
            ],
            fullyMarked: true,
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
            fields: [],
            fullyMarked: false,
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
            fields: [],
            fullyMarked: false,
        });
    });

    it('marks the amount when the back rejects it', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            status: 422,
            message: 'El monto debe ser mayor o igual a 0,01.',
            apiCode: 'VALIDATION_ERROR',
            fieldErrors: { fieldErrors: { com_monto: ['El monto debe ser mayor o igual a 0,01.'] } },
        });

        expect(resolveVentaError(error)).toMatchObject({
            fields: [{ field: 'com_monto', message: 'El monto debe ser mayor o igual a 0,01.' }],
            fullyMarked: true,
        });
    });

    it('keeps the toast when another rejected field is not in the form', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            status: 422,
            message: 'Revisá el monto y el cliente.',
            apiCode: 'VALIDATION_ERROR',
            fieldErrors: {
                fieldErrors: {
                    com_monto: ['El monto debe ser mayor o igual a 0,01.'],
                    usu_cli_dni: ['Revisá el DNI.'],
                },
            },
        });

        expect(resolveVentaError(error)).toEqual({
            message: 'Revisá el monto y el cliente.',
            fields: [{ field: 'com_monto', message: 'El monto debe ser mayor o igual a 0,01.' }],
            fullyMarked: false,
        });
    });

    it('falls back to a generic message for unknown errors', () => {
        expect(resolveVentaError(undefined).message).toBe(VENTA_ERROR_FALLBACK);
    });
});
