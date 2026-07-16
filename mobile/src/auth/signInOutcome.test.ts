import { describe, expect, it } from 'vitest';
import { mapSignInOutcome } from './signInOutcome';

describe('mapSignInOutcome', () => {
  it('routes incomplete onboarding to register profile', () => {
    expect(
      mapSignInOutcome({
        status: 'forbidden',
        reason: 'Completá tu perfil cliente para continuar.',
        user: {} as never,
      })
    ).toBe('onboarding');
  });

  it('routes unverified email to verify step', () => {
    expect(
      mapSignInOutcome({
        status: 'forbidden',
        reason: 'Correo electronico no verificado',
        user: {} as never,
      })
    ).toBe('verify_email');
  });
});
