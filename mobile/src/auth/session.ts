import { ApiDomainError, type ClienteApi } from '@loopin/api-client';
import { getRoleAccessDeniedMessage, isRoleAllowed } from '@loopin/auth-core';
import type { User } from 'firebase/auth';
import type { TerminosEstadoData } from '@loopin/api-contracts';

export type MobileAuthStatus =
  | 'checking'
  | 'signed_out'
  | 'validating'
  | 'cliente'
  | 'needs_tyc'
  | 'inactive'
  | 'forbidden'
  | 'error';

export type MobileSessionValidationResult =
  | { status: 'cliente'; user: User }
  | { status: 'needs_tyc'; user: User; terminos: TerminosEstadoData }
  | { status: 'inactive'; user: User; reason: string }
  | { status: 'forbidden'; reason: string; user: User }
  | { status: 'signed_out'; reason: string }
  | { status: 'error'; reason: string; error: unknown; user: User };

/**
 * 1) email verificado
 * 2) POST /usuarios/login → distingue inexistente (404), inactivo (ACCOUNT_INACTIVE) y activo
 * 3) GET /usuarios/validate_cliente + whitelist mobile
 * 4) GET /usuarios/terminos/estado → gate si requiere_aceptacion
 */
export async function validateClienteSession(
  user: User,
  api: ClienteApi,
  _options: { recordLogin?: boolean } = {}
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

    try {
      await api.recordLogin();
    } catch (error) {
      if (error instanceof ApiDomainError && error.status === 404) {
        return {
          status: 'forbidden',
          reason: 'Completá tu perfil cliente para continuar.',
          user,
        };
      }

      if (error instanceof ApiDomainError && error.code === 'ACCOUNT_INACTIVE') {
        return {
          status: 'inactive',
          reason:
            error.message ||
            'La cuenta se encuentra desactivada. ¿Querés reactivarla?',
          user,
        };
      }

      if (error instanceof ApiDomainError && error.status === 401) {
        return {
          status: 'signed_out',
          reason: 'La sesión expiró. Volvé a iniciar sesión.',
        };
      }

      throw error;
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

    try {
      const terminos = await api.getTerminosEstado();
      if (terminos.data.requiere_aceptacion) {
        return {
          status: 'needs_tyc',
          user,
          terminos: terminos.data,
        };
      }
    } catch (error) {
      if (error instanceof ApiDomainError && error.code === 'TYC_NOT_CONFIGURED') {
        return {
          status: 'error',
          reason: 'Los términos no están disponibles temporalmente. Intentá más tarde.',
          error,
          user,
        };
      }
      throw error;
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

    if (error instanceof ApiDomainError && error.code === 'ACCOUNT_INACTIVE') {
      return {
        status: 'inactive',
        reason:
          error.message ||
          'La cuenta se encuentra desactivada. ¿Querés reactivarla?',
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
