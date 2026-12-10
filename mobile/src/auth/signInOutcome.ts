// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-02).
import {
  isAccountInactiveReason,
  isEmailNotVerifiedReason,
  isIncompleteClienteOnboardingReason,
} from '@loopin/auth-core';
import type { MobileSessionValidationResult } from './session';

export type SignInOutcome =
  | 'cliente'
  | 'encargado'
  | 'needs_tyc'
  | 'onboarding'
  | 'verify_email'
  | 'inactive'
  | 'forbidden'
  | 'error';

export function mapSignInOutcome(
  result: MobileSessionValidationResult | null | undefined
): SignInOutcome {
  if (!result) return 'error';

  if (result.status === 'cliente') return 'cliente';
  if (result.status === 'encargado') return 'encargado';
  if (result.status === 'needs_tyc') return 'needs_tyc';
  if (result.status === 'inactive') return 'inactive';
  if (result.status === 'signed_out') return 'error';
  if (result.status === 'error') return 'error';

  if (result.status === 'forbidden') {
    if (isEmailNotVerifiedReason(result.reason)) return 'verify_email';
    if (isAccountInactiveReason(result.reason)) return 'inactive';
    if (isIncompleteClienteOnboardingReason(result.reason)) return 'onboarding';
    return 'forbidden';
  }

  return 'error';
}
