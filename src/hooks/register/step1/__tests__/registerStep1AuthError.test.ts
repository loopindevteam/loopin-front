import {
    classifyRegisterStep1AuthError,
    isBlockingFunctionAuthError,
    mapCreateAccountError,
    normalizeRegisterEmail,
} from '../registerStep1AuthError';

describe('normalizeRegisterEmail', () => {
    it('trims dead spaces and lowercases', () => {
        expect(normalizeRegisterEmail('  Stribouley@Yahoo.com.ar  ')).toBe(
            'stribouley@yahoo.com.ar'
        );
    });
});

describe('isBlockingFunctionAuthError', () => {
    it('detects EMAIL_NOT_VERIFIED on auth/internal-error (SDK mapping)', () => {
        const error = {
            code: 'auth/internal-error',
            message: 'Firebase: {"error":{"message":"EMAIL_NOT_VERIFIED"}} (auth/internal-error).',
        };

        expect(isBlockingFunctionAuthError(error)).toBe(true);
        expect(classifyRegisterStep1AuthError(error)).toEqual({
            kind: 'blocking-function',
        });
    });

    it('detects EMAIL_NOT_VERIFIED in customData when message is generic', () => {
        const error = {
            code: 'auth/internal-error',
            message: 'Firebase: Error (auth/internal-error).',
            customData: { errorMessage: 'EMAIL_NOT_VERIFIED' },
        };

        expect(isBlockingFunctionAuthError(error)).toBe(true);
    });

    it('detects the raw BLOCKING_FUNCTION_ERROR_RESPONSE string', () => {
        const error = {
            code: 'auth/internal-error',
            message: 'BLOCKING_FUNCTION_ERROR_RESPONSE : {"error":{"code":403}}',
        };

        expect(isBlockingFunctionAuthError(error)).toBe(true);
    });

    it('does not treat a plain internal-error as a blocking function', () => {
        const error = {
            code: 'auth/internal-error',
            message: 'Firebase: Error (auth/internal-error).',
        };

        expect(isBlockingFunctionAuthError(error)).toBe(false);
        expect(classifyRegisterStep1AuthError(error)).toEqual({
            kind: 'mapped-error',
            message: 'Error interno de Firebase. Intentá de nuevo.',
        });
    });
});

describe('classifyRegisterStep1AuthError', () => {
    it('classifies email already in use', () => {
        expect(
            classifyRegisterStep1AuthError({
                code: 'auth/email-already-in-use',
                message: 'Firebase: Error (auth/email-already-in-use).',
            })
        ).toEqual({ kind: 'already-in-use' });
    });

    it('does not map EMAIL_NOT_VERIFIED to the generic unexpected toast', () => {
        const outcome = classifyRegisterStep1AuthError({
            code: 'auth/internal-error',
            message: 'EMAIL_NOT_VERIFIED',
        });

        expect(outcome).not.toEqual({
            kind: 'mapped-error',
            message: 'Error inesperado al crear la cuenta',
        });
        expect(outcome.kind).toBe('blocking-function');
    });

    it('maps remaining firebase codes to specific copy', () => {
        expect(mapCreateAccountError('auth/invalid-email')).toBe(
            'El formato del email no es válido'
        );
        expect(mapCreateAccountError('auth/unauthorized-continue-uri')).toContain(
            'dominio no está autorizado'
        );
        expect(mapCreateAccountError('auth/unknown-xyz')).toBe(
            'Error inesperado al crear la cuenta'
        );
    });
});
