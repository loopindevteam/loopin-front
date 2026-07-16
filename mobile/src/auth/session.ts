import { ApiDomainError, type ClienteApi } from '@loopin/api-client';
import { getRoleAccessDeniedMessage, isRoleAllowed } from '@loopin/auth-core';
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

/**
 * Mismo orden que web AuthContext:
 * 1) email verificado
 * 2) GET /usuarios/validate → si no existe → onboarding (sin llamar /login)
 * 3) GET /usuarios/validate_cliente
 * 4) whitelist mobile (solo cliente)
 * 5) POST /usuarios/login (solo si es cliente)
 */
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

    const userExists = await api.validateUsuarioExists();
    if (!userExists) {
      return {
        status: 'forbidden',
        reason: 'Completá tu perfil cliente para continuar.',
        user,
      };
    }

    const isCliente = await api.validateCliente();
    const role = isCliente ? 'cliente' : null;

    if (!isRoleAllowed('mobile', role)) {
      return {
        status: 'forbidden',
        reason: getRoleAccessDeniedMessage('mobile', role),
        user,
      };
    }

    if (options.recordLogin) {
      try {
        await api.recordLogin();
      } catch {
        // No bloquear acceso si falla el contador de login.
      }
    }

    return { status: 'cliente', user };
  } catch (error) {
    if (error instanceof ApiDomainError && error.status === 401) {
      return {
        status: 'signed_out',
        reason: 'La sesión expiró. Volvé a iniciar sesión.',
      };
    }

    if (error instanceof ApiDomainError && error.status === 404) {
      return {
        status: 'forbidden',
        reason: 'Completá tu perfil cliente para continuar.',
        user,
      };
    }

    if (error instanceof ApiDomainError && error.status === 403) {
      return {
        status: 'forbidden',
        reason: error.message || getRoleAccessDeniedMessage('mobile'),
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
