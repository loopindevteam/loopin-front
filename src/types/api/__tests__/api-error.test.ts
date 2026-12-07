import {
    GENERIC_ERROR_MESSAGE,
    NETWORK_ERROR_MESSAGE,
    TIMEOUT_ERROR_MESSAGE,
    getApiErrorCode,
    getErrorMessage,
    isNonUserFacingErrorMessage,
    messageForHttpStatus,
    resolveApiDetailMessage,
    toUserFacingMessage,
} from '@/types/api-error';
import { apiProblem } from '@/test-utils/apiProblem';

describe('user-facing error sanitization', () => {
    it('detects Next.js Server Components digest messages', () => {
        expect(
            isNonUserFacingErrorMessage(
                'An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details. A digest property is included on this error instance which may provide additional details about the nature of the error.'
            )
        ).toBe(true);
    });

    it('detects bare HTTP status messages', () => {
        expect(isNonUserFacingErrorMessage('HTTP 409')).toBe(true);
        expect(isNonUserFacingErrorMessage('Error: HTTP 500')).toBe(true);
    });

    it('keeps real API messages', () => {
        expect(isNonUserFacingErrorMessage('Producto no encontrado')).toBe(false);
        expect(
            toUserFacingMessage('Producto no encontrado', 'fallback')
        ).toBe('Producto no encontrado');
    });

    it('getErrorMessage falls back for digested errors', () => {
        expect(
            getErrorMessage(
                new Error(
                    'An error occurred in the Server Components render. A digest property is included.'
                ),
                'Error al crear el cupón'
            )
        ).toBe('Error al crear el cupón');
    });

    it('resolveApiDetailMessage uses the Problem Details detail', () => {
        expect(
            resolveApiDetailMessage(
                apiProblem(409, 'PLAN_LIMIT_REACHED', 'Alcanzaste el límite de tu plan.'),
                409
            )
        ).toBe('Alcanzaste el límite de tu plan.');
    });
});

describe('technical messages never reach the UI', () => {
    it('replaces network errors with a connection message', () => {
        expect(toUserFacingMessage('Network error: Failed to fetch', 'fallback')).toBe(
            NETWORK_ERROR_MESSAGE
        );
        expect(getErrorMessage(new TypeError('Failed to fetch'), 'fallback')).toBe(
            NETWORK_ERROR_MESSAGE
        );
        expect(toUserFacingMessage('Load failed', 'fallback')).toBe(NETWORK_ERROR_MESSAGE);
    });

    it('warns that a timed out write may have been saved', () => {
        expect(toUserFacingMessage('API timeout after 15000ms: /compras', 'fallback')).toBe(
            TIMEOUT_ERROR_MESSAGE
        );
    });

    it('hides legacy client fallbacks and English rate limit messages', () => {
        expect(toUserFacingMessage('HTTP error! status: 500', 'No pudimos guardar')).toBe(
            'No pudimos guardar'
        );
        expect(toUserFacingMessage('Rate limit exceeded: 10 per 1 minute', 'fallback')).toBe(
            messageForHttpStatus(429)
        );
    });

    it('uses a generic Spanish fallback by default', () => {
        expect(getErrorMessage(undefined)).toBe(GENERIC_ERROR_MESSAGE);
    });
});

describe('resolveApiDetailMessage', () => {
    it('shows the validation summary of a 422', () => {
        expect(
            resolveApiDetailMessage(
                apiProblem(422, 'VALIDATION_ERROR', 'Falta completar el DNI.', {
                    errors: [
                        { campo: 'usuario.usu_dni', code: 'VALIDATION_ERROR', detail: 'Falta completar el DNI.' },
                    ],
                }),
                422
            )
        ).toBe('Falta completar el DNI.');
    });

    it('does not read the previous shapes of the back', () => {
        expect(
            resolveApiDetailMessage(
                { detail: [{ loc: ['body', 'usu_dni'], msg: 'Falta completar el DNI.' }] },
                422
            )
        ).toBe(messageForHttpStatus(422));
        expect(
            resolveApiDetailMessage({ detail: { code: 'X', mensaje: 'Texto viejo' } }, 409)
        ).toBe(messageForHttpStatus(409));
    });

    it('falls back to a status message without a readable body', () => {
        expect(resolveApiDetailMessage({}, 503)).toBe(messageForHttpStatus(503));
        expect(resolveApiDetailMessage({ detail: { code: 'X' } }, 500)).toBe(
            GENERIC_ERROR_MESSAGE
        );
    });
});

describe('getApiErrorCode', () => {
    it('reads the code from errors and Problem Details bodies', () => {
        expect(getApiErrorCode(apiProblem(409, 'DNI_ALREADY_REGISTERED', 'x'))).toBe(
            'DNI_ALREADY_REGISTERED'
        );
        expect(getApiErrorCode({ data: apiProblem(403, 'USER_INACTIVE', 'x') })).toBe(
            'USER_INACTIVE'
        );
        expect(getApiErrorCode({ detail: { code: 'USER_INACTIVE', mensaje: 'x' } })).toBeNull();
        expect(getApiErrorCode(null)).toBeNull();
    });
});
