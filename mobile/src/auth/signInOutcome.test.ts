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

  it('routes inactive status to inactive outcome', () => {
    expect(
      mapSignInOutcome({
        status: 'inactive',
        reason: 'La cuenta se encuentra desactivada',
        user: {} as never,
      })
    ).toBe('inactive');
  });

  it('does not treat inactive reason as onboarding', () => {
    expect(
      mapSignInOutcome({
        status: 'forbidden',
        reason: 'La cuenta se encuentra desactivada. ¿Querés reactivarla?',
        user: {} as never,
      })
    ).toBe('inactive');
  });
});
