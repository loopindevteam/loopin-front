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
        ).toEqual({ kind: 'field', fields: [{ field: 'dni', message: mensaje }], message: mensaje });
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
            fields: [{ field: 'fechaNacimiento', message: 'La fecha de nacimiento debe ser una fecha válida.' }],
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
        ).toEqual({ kind: 'session', message: 'Tu sesión venció. Iniciá sesión de nuevo.' });
    });

    it('marks every rejected field, once each', () => {
        expect(
            classifyClienteRegistroFailure(422, {
                type: 'urn:loopin:error:validation-error',
                status: 422,
                code: 'VALIDATION_ERROR',
                detail: 'Revisá los datos.',
                errors: [
                    { campo: 'cliente.cli_nom', code: 'VALIDATION_ERROR', detail: 'Ingresá tu nombre.' },
                    { campo: 'usuario.usu_cel', code: 'VALIDATION_ERROR', detail: 'Revisá el celular.' },
                    { campo: 'usuario.usu_username', code: 'VALIDATION_ERROR', detail: 'Otro.' },
                ],
            })
        ).toEqual({
            kind: 'field',
            fields: [
                { field: 'nombre', message: 'Ingresá tu nombre.' },
                { field: 'celular', message: 'Revisá el celular.' },
            ],
            message: 'Revisá los datos.',
        });
    });

    describe('with Problem Details', () => {
        const problem = (code: string, status: number, detail: string, extra = {}) => ({
            type: `urn:loopin:error:${code.toLowerCase().replace(/_/g, '-')}`,
            title: 'Título',
            status,
            code,
            detail,
            instance: '/usuarios/cliente',
            request_id: 'a1b2c3d4e5f6',
            ...extra,
        });

        it('points to the DNI field when it is already registered', () => {
            const mensaje = 'Ya hay una cuenta registrada con este DNI.';

            expect(
                classifyClienteRegistroFailure(
                    400,
                    problem('DNI_ALREADY_REGISTERED', 400, mensaje, {
                        errors: [{ campo: 'usu_dni', code: 'DNI_ALREADY_REGISTERED', detail: mensaje }],
                    })
                )
            ).toEqual({ kind: 'field', fields: [{ field: 'dni', message: mensaje }], message: mensaje });
        });

        it('maps a nested 422 field to the form field', () => {
            const mensaje = 'La fecha de nacimiento debe ser una fecha válida.';

            expect(
                classifyClienteRegistroFailure(
                    422,
                    problem('VALIDATION_ERROR', 422, mensaje, {
                        errors: [
                            { campo: 'cliente.cli_fecha_nac', code: 'VALIDATION_ERROR', detail: mensaje },
                        ],
                    })
                )
            ).toEqual({
                kind: 'field',
                fields: [{ field: 'fechaNacimiento', message: mensaje }],
                message: mensaje,
            });
        });

        it('asks to accept the terms again when they changed', () => {
            expect(
                classifyClienteRegistroFailure(
                    409,
                    problem('TYC_VERSION_OUTDATED', 409, 'x', { params: { version_actual: '4' } })
                )
            ).toEqual({ kind: 'terms', message: TERMINOS_COPY.versionOutdated });
        });

        it('explains an expired session', () => {
            expect(
                classifyClienteRegistroFailure(401, problem('UNAUTHENTICATED', 401, 'Token vencido'))
            ).toEqual({ kind: 'session', message: 'Tu sesión venció. Iniciá sesión de nuevo.' });
        });

        it('adds the support code to an internal error', () => {
            const result = classifyClienteRegistroFailure(
                500,
                problem('INTERNAL_ERROR', 500, 'Tuvimos un problema.')
            );

            expect(result).toEqual({
                kind: 'message',
                message: 'Tuvimos un problema. Si sigue pasando, escribinos con el código a1b2c3d4e5f6.',
            });
        });
    });

    it('falls back to a sign up message without a readable body', () => {
        expect(classifyClienteRegistroFailure(500, {})).toEqual({
            kind: 'message',
            message: CLIENTE_REGISTRO_FALLBACK,
        });
    });
});
