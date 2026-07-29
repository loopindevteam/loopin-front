import {
    getErrorMessage,
    isNonUserFacingErrorMessage,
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
