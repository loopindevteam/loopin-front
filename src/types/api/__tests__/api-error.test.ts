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

    it('resolveApiDetailMessage prefers detail.mensaje', () => {
        expect(
            resolveApiDetailMessage(
                {
                    detail: {
                        code: 'PLAN_LIMIT_REACHED',
                        mensaje: 'Se alcanzó el límite de tu plan',
                    },
                },
                409
            )
        ).toBe('Se alcanzó el límite de tu plan');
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
    it('prefers the validation summary sent by the backend', () => {
        expect(
            resolveApiDetailMessage(
                {
                    detail: [
                        { loc: ['body', 'usuario', 'usu_dni'], msg: 'Falta completar el DNI.', type: 'missing' },
                    ],
                    mensaje: 'Falta completar el DNI.',
                },
                422
            )
        ).toBe('Falta completar el DNI.');
    });

    it('joins validation messages without technical field paths', () => {
        const message = resolveApiDetailMessage(
            {
                detail: [
                    { loc: ['body', 'usuario', 'usu_dni'], msg: 'Falta completar el DNI.' },
                    { loc: ['body', 'cliente', 'cli_nom'], msg: 'Falta completar el nombre.' },
                ],
            },
            422
        );

        expect(message).toBe('Falta completar el DNI. Falta completar el nombre.');
        expect(message).not.toContain('usu_dni');
    });

    it('falls back to a status message without a readable body', () => {
        expect(resolveApiDetailMessage({}, 503)).toBe(messageForHttpStatus(503));
        expect(resolveApiDetailMessage({ detail: { code: 'X' } }, 500)).toBe(
            GENERIC_ERROR_MESSAGE
        );
    });
});

describe('getApiErrorCode', () => {
    it('reads the typed code from errors and raw bodies', () => {
        expect(getApiErrorCode({ detail: { code: 'DNI_ALREADY_REGISTERED', mensaje: 'x' } })).toBe(
            'DNI_ALREADY_REGISTERED'
        );
        expect(getApiErrorCode({ data: { detail: { code: 'USER_INACTIVE' } } })).toBe(
            'USER_INACTIVE'
        );
        expect(getApiErrorCode({ detail: [{ msg: 'x' }] })).toBeNull();
        expect(getApiErrorCode(null)).toBeNull();
    });
});
