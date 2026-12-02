import { describe, expect, it } from 'vitest';
import {
  buildClienteRegisterRequest,
  initialClienteRegisterValues,
  mapFirebaseRegisterError,
  validateClienteRegisterForm,
  validateClienteRegisterProfile,
} from './clienteRegisterForm';

describe('cliente mobile register form', () => {
  it('builds the backend request with normalized username and selected location', () => {
    const request = buildClienteRegisterRequest(
      {
        email: 'ana@example.com',
        password: 'Loopin!1',
        confirmPassword: 'Loopin!1',
        firstName: 'Ana María',
        lastName: 'Pérez',
        dni: '30111222',
        phone: '1122334455',
        birthDate: '1998-04-20',
        provinciaId: 1,
        localidadId: 42,
      },
      '1.0.0'
    );

    expect(request).toEqual({
      usuario: {
        usu_username: 'anamariaperez',
        usu_cel: '1122334455',
        usu_dni: '30111222',
        usu_loc_id: 42,
        tyc_version: '1.0.0',
      },
      cliente: {
        cli_nom: 'Ana María',
        cli_ape: 'Pérez',
        cli_fecha_nac: '1998-04-20',
      },
    });
  });

  it('validates passwords and DNI before touching Firebase', () => {
    const result = validateClienteRegisterForm({
      ...initialClienteRegisterValues,
      email: 'bad',
      password: 'abc',
      confirmPassword: 'def',
      dni: '12',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.password).toBeTruthy();
      expect(result.errors.confirmPassword).toBeTruthy();
      expect(result.errors.dni).toBeTruthy();
    }
  });

  it('maps known Firebase errors semantically', () => {
    expect(mapFirebaseRegisterError({ code: 'auth/email-already-in-use' })).toContain('Iniciá sesión');
    expect(mapFirebaseRegisterError({ code: 'auth/network-request-failed' })).toContain('internet');
  });

  it('does not count spaces as a valid special character', () => {
    const result = validateClienteRegisterForm({
      ...initialClienteRegisterValues,
      email: 'ana@example.com',
      password: 'Loopin!1 ',
      confirmPassword: 'Loopin!1 ',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.password).toContain('espacios');
  });

  it('validates profile without requiring password', () => {
    const result = validateClienteRegisterProfile({
      ...initialClienteRegisterValues,
      password: '',
      confirmPassword: '',
      firstName: 'Ana',
      lastName: 'Perez',
      dni: '30111222',
      phone: '1122334455',
      birthDate: '1998-04-20',
      localidadId: 42,
    });

    expect(result.ok).toBe(true);
  });

  it('rejects incomplete profile fields', () => {
    const result = validateClienteRegisterProfile({
      ...initialClienteRegisterValues,
      firstName: 'A',
      lastName: '',
      dni: '12',
      phone: '1',
      birthDate: '01/01/1998',
      localidadId: 0,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.firstName).toBeTruthy();
      expect(result.errors.lastName).toBeTruthy();
      expect(result.errors.dni).toBeTruthy();
      expect(result.errors.localidadId).toBeTruthy();
    }
  });
});
