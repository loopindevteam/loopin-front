import { describe, expect, it } from 'vitest';
import {
  isAccountInactiveReason,
  isIncompleteClienteOnboardingReason,
} from '@loopin/auth-core';

describe('onboarding reason helpers', () => {
  it('detects inactive account reasons', () => {
    expect(
      isAccountInactiveReason('La cuenta se encuentra desactivada. ¿Querés reactivarla?')
    ).toBe(true);
    expect(isAccountInactiveReason('ACCOUNT_INACTIVE')).toBe(true);
  });

  it('never treats inactive as onboarding', () => {
    expect(
      isIncompleteClienteOnboardingReason(
        'La cuenta se encuentra desactivada. ¿Querés reactivarla?'
      )
    ).toBe(false);
  });

  it('still detects incomplete profile as onboarding', () => {
    expect(
      isIncompleteClienteOnboardingReason('Completá tu perfil cliente para continuar.')
    ).toBe(true);
  });
});
