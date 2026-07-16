import {
  isEmailNotVerifiedReason,
  isIncompleteClienteOnboardingReason,
} from '@loopin/auth-core';
import type { MobileSessionValidationResult } from './session';

export type SignInOutcome =
  | 'cliente'
  | 'onboarding'
  | 'verify_email'
  | 'forbidden'
  | 'error';

export function mapSignInOutcome(
  result: MobileSessionValidationResult | null | undefined
): SignInOutcome {
  if (!result) return 'error';

  if (result.status === 'cliente') return 'cliente';
  if (result.status === 'signed_out') return 'error';
  if (result.status === 'error') return 'error';

  if (result.status === 'forbidden') {
    if (isEmailNotVerifiedReason(result.reason)) return 'verify_email';
    if (isIncompleteClienteOnboardingReason(result.reason)) return 'onboarding';
    return 'forbidden';
  }

  return 'error';
}
