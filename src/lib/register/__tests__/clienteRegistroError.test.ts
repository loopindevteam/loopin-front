import {
    CLIENTE_REGISTRO_FALLBACK,
    classifyClienteRegistroFailure,
} from '@/lib/register/clienteRegistroError';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';
import { NETWORK_ERROR_MESSAGE } from '@/types/api-error';

describe('classifyClienteRegistroFailure', () => {
    it('points to the DNI field when it is already registered', () => {
        const mensaje = 'Ya hay una cuenta registrada con este DNI. Revisá que el número sea correcto.';

        expect(
            classifyClienteRegistroFailure(400, {
                detail: { code: 'DNI_ALREADY_REGISTERED', mensaje, campo: 'usu_dni' },
            })
        ).toEqual({ kind: 'field', field: 'dni', fieldMessage: mensaje, message: mensaje });
    });

    it('sends to login when the account already finished the sign up', () => {
        expect(
            classifyClienteRegistroFailure(400, {
                detail: {
                    code: 'USER_ALREADY_REGISTERED',
                    mensaje: 'Tu cuenta ya está registrada. Iniciá sesión para continuar.',
                },
            })
        ).toEqual({
            kind: 'already-registered',
            message: 'Tu cuenta ya está registrada. Iniciá sesión para continuar.',
        });
    });

    it('asks to accept the terms again when they changed', () => {
        expect(
            classifyClienteRegistroFailure(409, {
                detail: { code: 'TYC_VERSION_OUTDATED', mensaje: 'Version desactualizada' },
            })
        ).toEqual({ kind: 'terms', message: TERMINOS_COPY.versionOutdated });
    });

    it('maps a 422 field to the form field and keeps the summary', () => {
        expect(
            classifyClienteRegistroFailure(422, {
                detail: [
                    {
                        loc: ['body', 'cliente', 'cli_fecha_nac'],
                        msg: 'La fecha de nacimiento debe ser una fecha válida.',
                        type: 'date_parsing',
                    },
                ],
                mensaje: 'La fecha de nacimiento debe ser una fecha válida.',
            })
        ).toEqual({
            kind: 'field',
            field: 'fechaNacimiento',
            fieldMessage: 'La fecha de nacimiento debe ser una fecha válida.',
            message: 'La fecha de nacimiento debe ser una fecha válida.',
        });
    });

    it('shows the backend message for other rejections', () => {
        expect(
            classifyClienteRegistroFailure(400, {
                detail: {
                    code: 'USERNAME_TAKEN',
                    mensaje: 'No pudimos generar el nombre de usuario. Volvé a intentar.',
                },
            })
        ).toEqual({
            kind: 'message',
            message: 'No pudimos generar el nombre de usuario. Volvé a intentar.',
        });
    });

    it('keeps the connection message when there was no response', () => {
        expect(
            classifyClienteRegistroFailure(0, { error: NETWORK_ERROR_MESSAGE })
        ).toEqual({ kind: 'message', message: NETWORK_ERROR_MESSAGE });
    });

    it('explains a rejected token instead of showing the backend text', () => {
        expect(
            classifyClienteRegistroFailure(401, { detail: 'Token invalido o expirado' })
        ).toEqual({ kind: 'message', message: 'Tu sesión venció. Iniciá sesión de nuevo.' });
    });

    it('falls back to a sign up message without a readable body', () => {
        expect(classifyClienteRegistroFailure(500, {})).toEqual({
            kind: 'message',
            message: CLIENTE_REGISTRO_FALLBACK,
        });
    });
});
