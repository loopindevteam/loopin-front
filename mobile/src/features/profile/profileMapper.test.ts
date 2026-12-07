import { describe, expect, it } from 'vitest';
import { clienteProfileResponseSchema } from '@loopin/api-contracts';
import { mapClienteProfile } from './profileMapper';

describe('cliente profile contract and mapper', () => {
  it('accepts the backend ver_perfil shape and maps a mobile view model', () => {
    const response = clienteProfileResponseSchema.parse({
      usuario: {
        usu_username: 'joaquin',
        usu_mail: 'joaquin@example.com',
        usu_cel: '1122334455',
        usu_dni: '12345678',
        cli_nom: 'Joaquín',
        cli_ape: 'Pozzo',
        cli_fec_nac: '1995-04-12',
        loc_nom: 'Buenos Aires',
      },
      mensaje: 'Usuario obtenido correctamente',
    });

    expect(mapClienteProfile(response)).toMatchObject({
      displayName: 'Joaquín Pozzo',
      initials: 'JP',
      username: 'joaquin',
      clientId: null,
      email: 'joaquin@example.com',
      phone: '1122334455',
      dni: '12345678',
      birthDate: '12/04/1995',
      location: 'Buenos Aires',
    });
  });

  it('falls back safely when optional profile fields are missing', () => {
    const response = clienteProfileResponseSchema.parse({
      usuario: {
        usu_username: 'cliente_1',
        usu_mail: 'cliente@example.com',
        usu_cel: null,
        usu_dni: '',
        cli_nom: null,
        cli_ape: null,
        cli_fec_nac: null,
        loc_nom: null,
      },
      mensaje: 'Usuario obtenido correctamente',
    });

    const profile = mapClienteProfile(response);

    expect(profile.displayName).toBe('cliente_1');
    // Sin nombre: iniciales desde email (`cliente@…` → CL).
    expect(profile.initials).toBe('CL');
    expect(profile.phone).toBeNull();
    expect(profile.dni).toBeNull();
    expect(profile.birthDate).toBeNull();
    expect(profile.location).toBeNull();
    expect(profile.completionItems.every((item) => !item.completed)).toBe(true);
  });

  it('maps cli_id when the backend includes it', () => {
    const response = clienteProfileResponseSchema.parse({
      usuario: {
        usu_username: 'joaquin',
        usu_mail: 'joaquin@example.com',
        cli_id: 42,
        cli_nom: 'Joaquín',
        cli_ape: 'Pozzo',
      },
      mensaje: 'ok',
    });

    expect(mapClienteProfile(response).clientId).toBe(42);
  });
});

