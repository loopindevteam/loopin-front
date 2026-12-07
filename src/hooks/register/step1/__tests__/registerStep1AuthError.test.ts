import {
    classifyRegisterStep1AuthError,
    normalizeRegisterEmail,
} from '../registerStep1AuthError';

describe('normalizeRegisterEmail', () => {
    it('trims dead spaces and lowercases', () => {
        expect(normalizeRegisterEmail('  Stribouley@Yahoo.com.ar  ')).toBe(
            'stribouley@yahoo.com.ar'
        );
    });
});

describe('classifyRegisterStep1AuthError', () => {
    it('classifies email already in use with a voseo message', () => {
        const outcome = classifyRegisterStep1AuthError({
            code: 'auth/email-already-in-use',
            message: 'Firebase: Error (auth/email-already-in-use).',
        });

        expect(outcome.kind).toBe('already-in-use');
        expect(outcome).toEqual({
            kind: 'already-in-use',
            message:
                'Ya hay una cuenta con este email. Si es tuya, iniciá sesión o recuperá tu contraseña.',
        });
    });

    it('treats EMAIL_NOT_VERIFIED from beforeSignIn as the blocking function', () => {
        expect(
            classifyRegisterStep1AuthError({
                code: 'auth/internal-error',
                message: 'Firebase: {"error":{"message":"EMAIL_NOT_VERIFIED"}} (auth/internal-error).',
            })
        ).toEqual({ kind: 'blocking-function' });
    });

    it('keeps any beforeSignIn block as the blocking function', () => {
        expect(
            classifyRegisterStep1AuthError({
                code: 'auth/internal-error',
                message: 'BLOCKING_FUNCTION_ERROR_RESPONSE : {"error":{"message":"OTRO_MOTIVO"}}',
            })
        ).toEqual({ kind: 'blocking-function' });
    });

    it('maps a plain internal-error to the create-account default', () => {
        expect(
            classifyRegisterStep1AuthError({
                code: 'auth/internal-error',
                message: 'Firebase: Error (auth/internal-error).',
            })
        ).toEqual({
            kind: 'mapped-error',
            message: 'No pudimos crear tu cuenta. Intentá de nuevo en unos minutos.',
        });
    });

    it('maps known firebase codes to the shared catalog', () => {
        expect(classifyRegisterStep1AuthError({ code: 'auth/weak-password' })).toEqual({
            kind: 'mapped-error',
            message: 'La contraseña es muy débil. Usá al menos 6 caracteres.',
        });
        expect(classifyRegisterStep1AuthError({ code: 'auth/network-request-failed' })).toEqual({
            kind: 'mapped-error',
            message: 'No pudimos conectarnos. Revisá tu conexión a internet e intentá de nuevo.',
        });
    });
});
