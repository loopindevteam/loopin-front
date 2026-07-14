import { ApiDomainError, type ClienteApi } from '@loopin/api-client';
import type { User } from 'firebase/auth';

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
    if (!user.emailVerified) {
      return {
        status: 'forbidden',
        reason: 'Correo electronico no verificado',
        user,
      };
    }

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
        reason: 'La sesión expiró. Volvé a iniciar sesión.',
      };
    }

    if (error instanceof ApiDomainError && error.status === 403) {
      return {
        status: 'forbidden',
        reason: error.message || 'Tu cuenta no tiene perfil cliente habilitado para esta app.',
        user,
      };
    }

    return {
      status: 'error',
      reason: error instanceof Error ? error.message : 'No se pudo validar la sesión.',
      error,
      user,
    };
  }
}
