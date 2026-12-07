import {
    EMAIL_NOT_VERIFIED_MESSAGE,
    firebaseAuthErrorCode,
    firebaseAuthErrorMessage,
    isBlockingFunctionError,
    isExpiredActionCodeError,
    isUnusableActionLinkError,
} from '@loopin/auth-core';
import { AuthBackendUnavailableError } from '@/lib/auth/authBackendError';
import { authErrorMessage } from '@/lib/auth/authErrorMessage';
import { ApiHttpError } from '@/types/api-error';

describe('isBlockingFunctionError', () => {
    it('detects EMAIL_NOT_VERIFIED in the message (SDK mapping)', () => {
        expect(
            isBlockingFunctionError({
                code: 'auth/internal-error',
                message: 'Firebase: {"error":{"message":"EMAIL_NOT_VERIFIED"}} (auth/internal-error).',
            })
        ).toBe(true);
    });

    it('detects EMAIL_NOT_VERIFIED in customData when the message is generic', () => {
        expect(
            isBlockingFunctionError({
                code: 'auth/internal-error',
                message: 'Firebase: Error (auth/internal-error).',
                customData: { errorMessage: 'EMAIL_NOT_VERIFIED' },
            })
        ).toBe(true);
    });

    it('detects the raw BLOCKING_FUNCTION_ERROR_RESPONSE string', () => {
        expect(
            isBlockingFunctionError({
                code: 'auth/internal-error',
                message: 'BLOCKING_FUNCTION_ERROR_RESPONSE : {"error":{"code":403}}',
            })
        ).toBe(true);
    });

    it('does not treat a plain internal-error or a non-object as a blocking function', () => {
        expect(
            isBlockingFunctionError({
                code: 'auth/internal-error',
                message: 'Firebase: Error (auth/internal-error).',
            })
        ).toBe(false);
        expect(isBlockingFunctionError(null)).toBe(false);
        expect(isBlockingFunctionError('EMAIL_NOT_VERIFIED')).toBe(false);
    });
});

describe('firebaseAuthErrorMessage', () => {
    it('gives the same text for unknown email and wrong password (no enumeration)', () => {
        const wrong = firebaseAuthErrorMessage({ code: 'auth/wrong-password' }, 'login');
        expect(firebaseAuthErrorMessage({ code: 'auth/user-not-found' }, 'login')).toBe(wrong);
        expect(firebaseAuthErrorMessage({ code: 'auth/invalid-credential' }, 'login')).toBe(wrong);
        expect(wrong).toBe('El email o la contraseña no son correctos.');
    });

    it('only blames the email for a beforeSignIn block that says EMAIL_NOT_VERIFIED', () => {
        const otherBlock = {
            code: 'auth/internal-error',
            message: 'BLOCKING_FUNCTION_ERROR_RESPONSE : {"error":{"message":"OTRO_MOTIVO"}}',
        };
        expect(isBlockingFunctionError(otherBlock)).toBe(true);
        expect(firebaseAuthErrorMessage(otherBlock, 'login')).toBe(
            'No pudimos iniciar sesión. Intentá de nuevo en unos minutos.'
        );
    });

    it('maps a missing account while validating a session to an expired session', () => {
        expect(firebaseAuthErrorMessage({ code: 'auth/user-not-found' }, 'session')).toBe(
            'Tu sesión venció. Iniciá sesión de nuevo.'
        );
        expect(firebaseAuthErrorMessage({ code: 'auth/network-request-failed' }, 'session')).toContain(
            'Revisá tu conexión'
        );
    });

    it('explains an unverified email on login', () => {
        expect(
            firebaseAuthErrorMessage(
                { code: 'auth/internal-error', message: 'EMAIL_NOT_VERIFIED' },
                'login'
            )
        ).toBe(EMAIL_NOT_VERIFIED_MESSAGE);
    });

    it('uses the flow text for a flow-specific code and the common text otherwise', () => {
        expect(firebaseAuthErrorMessage({ code: 'auth/too-many-requests' }, 'resendVerification')).toBe(
            'Ya te mandamos varios emails seguidos. Esperá unos minutos antes de pedir otro.'
        );
        expect(firebaseAuthErrorMessage({ code: 'auth/too-many-requests' }, 'login')).toBe(
            'Hiciste demasiados intentos seguidos. Esperá unos minutos y volvé a intentar.'
        );
        expect(firebaseAuthErrorMessage({ code: 'auth/popup-blocked' }, 'google')).toContain(
            'ventanas emergentes'
        );
    });

    it('falls back to the flow default for unknown or missing codes', () => {
        expect(firebaseAuthErrorMessage({ code: 'auth/unknown-xyz' }, 'verifyEmail')).toBe(
            'No pudimos verificar tu email. Intentá de nuevo en unos minutos.'
        );
        expect(firebaseAuthErrorMessage(new Error('boom'), 'passwordResetRequest')).toBe(
            'No pudimos enviarte el enlace. Intentá de nuevo en unos minutos.'
        );
    });

    it('recognizes expired or used action codes', () => {
        expect(isExpiredActionCodeError({ code: 'auth/expired-action-code' })).toBe(true);
        expect(isExpiredActionCodeError({ code: 'auth/invalid-action-code' })).toBe(true);
        expect(isExpiredActionCodeError({ code: 'auth/network-request-failed' })).toBe(false);
        expect(isUnusableActionLinkError({ code: 'auth/user-not-found' })).toBe(true);
        expect(isUnusableActionLinkError({ code: 'auth/expired-action-code' })).toBe(true);
        expect(isUnusableActionLinkError({ code: 'auth/network-request-failed' })).toBe(false);
        expect(firebaseAuthErrorMessage({ code: 'auth/expired-action-code' }, 'passwordResetConfirm')).toBe(
            'El enlace para cambiar la contraseña venció. Pedí uno nuevo.'
        );
    });

    it('only reads codes that start with auth/', () => {
        expect(firebaseAuthErrorCode({ code: 'auth/user-disabled' })).toBe('auth/user-disabled');
        expect(firebaseAuthErrorCode({ code: 'NOT_FOUND' })).toBeNull();
        expect(firebaseAuthErrorCode(undefined)).toBeNull();
    });
});

describe('authErrorMessage', () => {
    it('uses the Loopin message for errors without a Firebase code', () => {
        expect(authErrorMessage(new Error('No pudimos cargar tu perfil. Intentá de nuevo.'), 'login')).toBe(
            'No pudimos cargar tu perfil. Intentá de nuevo.'
        );
        expect(
            authErrorMessage(new ApiHttpError('Tu cuenta está inactiva.', 403, { detail: 'x' }), 'google')
        ).toBe('Tu cuenta está inactiva.');
    });

    it('explains an unavailable backend before reading Firebase codes', () => {
        expect(
            authErrorMessage(new AuthBackendUnavailableError('Loopin está en mantenimiento.', 503), 'login')
        ).toBe('Loopin está en mantenimiento.');
    });

    it('never shows internal texts', () => {
        expect(authErrorMessage(new Error('Failed to fetch'), 'login')).toBe(
            'No pudimos conectarnos con Loopin. Revisá tu conexión a internet e intentá de nuevo.'
        );
    });
});
