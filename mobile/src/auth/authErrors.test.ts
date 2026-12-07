import { describe, expect, it } from 'vitest';
import {
  mapAuthIssue,
  mapFirebaseAuthError,
  mapPasswordResetError,
} from './authErrors';

describe('mobile auth error mappers', () => {
  it('maps Firebase login errors to user-safe messages', () => {
    expect(mapFirebaseAuthError({ code: 'auth/invalid-credential' })).toBe('Email o contraseña incorrectos.');
    expect(mapFirebaseAuthError({ code: 'auth/network-request-failed' })).toContain('internet');
  });

  it('maps password reset without leaking account existence', () => {
    expect(mapPasswordResetError({ code: 'auth/user-not-found' })).toContain('Si el email existe');
    expect(mapPasswordResetError({ code: 'auth/invalid-email' })).toBe('Ingresá un email válido.');
  });

  it('maps auth issues to recovery actions', () => {
    expect(mapAuthIssue('Correo electronico no verificado')).toMatchObject({
      primaryAction: 'verify_email',
    });
    expect(mapAuthIssue('Completá tu registro para continuar.')).toMatchObject({
      primaryAction: 'register',
    });
    expect(mapAuthIssue('Tu cuenta no tiene rol cliente para usar esta app.')).toMatchObject({
      primaryAction: 'business_web',
      secondaryAction: 'login',
    });
    expect(mapAuthIssue('La sesión expiró.')).toMatchObject({
      primaryAction: 'login',
    });
  });
});
