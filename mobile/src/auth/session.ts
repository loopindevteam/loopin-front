import { ApiDomainError, apiErrorMessage, type ClienteApi } from '@loopin/api-client';
import type { User } from '@firebase/auth';
import { firebaseAuthErrorCode, firebaseAuthErrorMessage } from '@loopin/auth-core';

const SESSION_VALIDATION_FALLBACK =
  'No pudimos validar tu sesión. Intentá de nuevo en unos minutos.';

export type MobileAuthStatus =
  | 'checking'
  | 'signed_out'
  | 'validating'
  | 'cliente'
  | 'forbidden'
  | 'error';

export type MobileSessionValidationResult =
  | { status: 'cliente'; user: User }
  | { status: 'forbidden'; reason: string; user: User }
  | { status: 'signed_out'; reason: string }
  | { status: 'error'; reason: string; error: unknown; user: User };

export async function validateClienteSession(
  user: User,
  api: ClienteApi,
  options: { recordLogin?: boolean } = {}
): Promise<MobileSessionValidationResult> {
  try {
    await user.getIdToken();

    if (options.recordLogin) {
      await api.recordLogin();
    }

    const isCliente = await api.validateCliente();

    if (isCliente) {
      return { status: 'cliente', user };
    }

    return {
      status: 'forbidden',
      reason: 'Tu cuenta no tiene rol cliente para usar esta app.',
      user,
    };
  } catch (error) {
    if (error instanceof ApiDomainError && error.status === 401) {
      return {
        status: 'signed_out',
        reason: 'Tu sesión venció. Iniciá sesión de nuevo.',
      };
    }

    if (error instanceof ApiDomainError && error.status === 403) {
      return {
        status: 'forbidden',
        reason: error.message || 'Tu cuenta no tiene acceso a la app cliente.',
        user,
      };
    }

    return {
      status: 'error',
      // El mensaje de la API ya es para el usuario (sin conexión o una
      // respuesta inesperada no se muestran crudas); un error de Firebase se
      // traduce por código.
      reason:
        error instanceof ApiDomainError || error instanceof TypeError
          ? apiErrorMessage(error, SESSION_VALIDATION_FALLBACK)
          : firebaseAuthErrorCode(error)
            ? firebaseAuthErrorMessage(error, 'session')
            : SESSION_VALIDATION_FALLBACK,
      error,
      user,
    };
  }
}
