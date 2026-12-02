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

  it('routes needs_tyc status to needs_tyc outcome', () => {
    expect(
      mapSignInOutcome({
        status: 'needs_tyc',
        user: {} as never,
        terminos: {
          version_actual: '1.0.0',
          url_documento: 'https://example.com/tyc.pdf',
          fecha_publicacion: '2026-07-28T00:00:00',
          version_aceptada: null,
          fecha_aceptacion: null,
          vigente: false,
          requiere_aceptacion: true,
        },
      })
    ).toBe('needs_tyc');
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
