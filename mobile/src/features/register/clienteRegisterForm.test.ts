import { describe, expect, it } from 'vitest';
import {
  buildClienteRegisterRequest,
  initialClienteRegisterValues,
  mapFirebaseRegisterError,
  validateClienteRegisterForm,
} from './clienteRegisterForm';

describe('cliente mobile register form', () => {
  it('builds the backend request with normalized username and selected location', () => {
    const request = buildClienteRegisterRequest({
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
    });

    expect(request).toEqual({
      usuario: {
        usu_username: 'anamariaperez',
        usu_cel: '1122334455',
        usu_dni: '30111222',
        usu_loc_id: 42,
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
    expect(mapFirebaseRegisterError({ code: 'auth/email-already-in-use' })).toContain('email ya está registrado');
    expect(mapFirebaseRegisterError({ code: 'auth/network-request-failed' })).toContain('internet');
  });

  it('does not count spaces as a valid special character', () => {
    const result = validateClienteRegisterForm({
      ...initialClienteRegisterValues,
      email: 'ana@example.com',
      password: 'Abcde ',
      confirmPassword: 'Abcde ',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.password).toContain('espacios');
  });
});
