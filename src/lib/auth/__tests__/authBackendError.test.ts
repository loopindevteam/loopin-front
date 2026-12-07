import {
    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
    AuthBackendUnavailableError,
    authBackendUnavailableMessage,
    isAuthBackendUnavailableError,
} from '@/lib/auth/authBackendError';
import { ApiHttpError } from '@/types/api-error';

describe('authBackendError', () => {
    it('AuthBackendUnavailableError keeps its message', () => {
        const error = new AuthBackendUnavailableError('Servicio temporalmente en mantenimiento');
        expect(isAuthBackendUnavailableError(error)).toBe(true);
        expect(authBackendUnavailableMessage(error)).toBe('Servicio temporalmente en mantenimiento');
        expect(new AuthBackendUnavailableError().message).toBe(AUTH_BACKEND_UNAVAILABLE_MESSAGE);
    });

    it('isAuthBackendUnavailableError detects ApiHttpError 5xx', () => {
        const error = new ApiHttpError('down', 502, { detail: 'Bad Gateway' });
        expect(isAuthBackendUnavailableError(error)).toBe(true);
        expect(authBackendUnavailableMessage(error)).toBe('Bad Gateway');
    });
});
