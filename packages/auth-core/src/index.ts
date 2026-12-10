// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (B-03).
import type { AuthRole } from '@loopin/api-contracts';

export const CLIENT_HOME_ROUTE = '/home';
export const MOBILE_CLIENT_HOME_ROUTE = '/(cliente)/home';

export function isClienteRole(role: AuthRole | null | undefined): role is 'cliente' {
  return role === 'cliente';
}

export function assertClienteRole(role: AuthRole | null | undefined): asserts role is 'cliente' {
  if (!isClienteRole(role)) {
    throw new Error('La app mobile inicial solo admite rol cliente');
  }
}

export {
  EMAIL_NOT_VERIFIED_MESSAGE,
  firebaseAuthErrorCode,
  firebaseAuthErrorMessage,
  isBlockingFunctionError,
  isEmailNotVerifiedBlockingError,
  isExpiredActionCodeError,
  isUnusableActionLinkError,
  type FirebaseAuthFlow,
} from './firebaseErrors';
