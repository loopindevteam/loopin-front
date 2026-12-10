// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-01, C-04).
import { ApiDomainError, isApiDomainError } from '@loopin/api-client';

/** True cuando el backend rechaza por cliente dado de baja. */
export function isClienteInactiveError(error: unknown): error is ApiDomainError {
  return (
    isApiDomainError(error) &&
    (error.code === 'USER_INACTIVE' || error.code === 'ACCOUNT_INACTIVE')
  );
}
