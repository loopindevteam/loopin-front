import {
    firebaseAuthErrorCode,
    firebaseAuthErrorMessage,
    isBlockingFunctionError,
    type FirebaseAuthFlow,
} from '@loopin/auth-core';
import {
    authBackendUnavailableMessage,
    isAuthBackendUnavailableError,
} from '@/lib/auth/authBackendError';
import { errorMessageOf } from '@/lib/ui/notifyError';

/**
 * Mensaje para el usuario de un error en un flujo de auth: la API caída,
 * un error de Firebase (por su código) o un error de Loopin, que ya trae su
 * mensaje (validación de la cuenta o del perfil).
 */
export function authErrorMessage(error: unknown, flow: FirebaseAuthFlow): string {
    if (isAuthBackendUnavailableError(error)) return authBackendUnavailableMessage(error);
    if (firebaseAuthErrorCode(error) || isBlockingFunctionError(error)) {
        return firebaseAuthErrorMessage(error, flow);
    }
    return errorMessageOf(error, firebaseAuthErrorMessage(null, flow));
}

/** Se cerró la sesión de la cuenta recién creada antes de verificar el email. */
export const VERIFICATION_SESSION_LOST_MESSAGE =
    'Tu sesión se cerró. Iniciá sesión para terminar de verificar tu email.';

/**
 * Motivo de un reenvío fallido del email de verificación. `tooManyRequests`
 * indica que Firebase frena los envíos: el botón tiene que esperar.
 */
export function resendVerificationFailure(error: unknown): {
    message: string;
    tooManyRequests: boolean;
} {
    return {
        message: authErrorMessage(error, 'resendVerification'),
        tooManyRequests: firebaseAuthErrorCode(error) === 'auth/too-many-requests',
    };
}
