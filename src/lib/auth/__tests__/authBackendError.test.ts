import {
    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
    AuthBackendUnavailableError,
    authBackendUnavailableMessage,
    isAuthBackendUnavailableError,
    throwIfAuthBackendUnavailable,
    toAuthBackendUnavailableError,
} from '@/lib/auth/authBackendError';
import { ApiHttpError } from '@/types/api-error';

describe('authBackendError', () => {
    it('throwIfAuthBackendUnavailable ignores <500', () => {
        expect(() => throwIfAuthBackendUnavailable(404)).not.toThrow();
        expect(() => throwIfAuthBackendUnavailable(401)).not.toThrow();
    });

    it('throwIfAuthBackendUnavailable throws on 503 with API detail', () => {
        expect(() =>
            throwIfAuthBackendUnavailable(503, {
                detail: 'Servicio temporalmente en mantenimiento',
            })
        ).toThrow(AuthBackendUnavailableError);

        try {
            throwIfAuthBackendUnavailable(503, {
                detail: 'Servicio temporalmente en mantenimiento',
            });
        } catch (error) {
            expect(isAuthBackendUnavailableError(error)).toBe(true);
            expect(authBackendUnavailableMessage(error)).toBe(
                'Servicio temporalmente en mantenimiento'
            );
        }
    });

    it('toAuthBackendUnavailableError wraps network failures', () => {
        const wrapped = toAuthBackendUnavailableError(new TypeError('Failed to fetch'));
        expect(wrapped).toBeInstanceOf(AuthBackendUnavailableError);
        expect(wrapped.message).toBe(AUTH_BACKEND_UNAVAILABLE_MESSAGE);
    });

    it('isAuthBackendUnavailableError detects ApiHttpError 5xx', () => {
        const error = new ApiHttpError('down', 502, { detail: 'Bad Gateway' });
        expect(isAuthBackendUnavailableError(error)).toBe(true);
        expect(authBackendUnavailableMessage(error)).toBe('Bad Gateway');
    });
});
