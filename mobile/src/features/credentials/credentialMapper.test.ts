import { describe, expect, it } from 'vitest';
import { clienteCredentialsResponseSchema } from '@loopin/api-contracts';
import {
  mapClienteCredentials,
  maskCredentialNumber,
} from './credentialMapper';

describe('cliente credentials mapper', () => {
  it('normalizes backend credentials with numeric or string points', () => {
    const parsed = clienteCredentialsResponseSchema.parse({
      tarjetas: [
        {
          tar_id: '7',
          neg_id: '2',
          suc_id: 3,
          tar_nro: '30111222',
          tar_puntos_disponibles: '120.5',
          tar_fecha_emision: '2026-07-01T12:00:00Z',
          tar_activa: 1,
          suc_nom: 'Café Centro',
        },
        {
          tar_id: 8,
          neg_id: 4,
          suc_id: 5,
          tar_nro: '9999',
          tar_puntos_disponibles: 20,
          tar_fecha_emision: 'bad-date',
          tar_activa: 'false',
          suc_nom: null,
        },
      ],
      mensaje: 'Tarjetas obtenidas correctamente',
    });

    const result = mapClienteCredentials(parsed);

    expect(result.credentials).toHaveLength(2);
    expect(result.credentials[0]).toMatchObject({
      id: 7,
      negocioId: 2,
      sucursalId: 3,
      maskedCardNumber: '•••• 1222',
      points: 120.5,
      pointsLabel: '120,5 pts',
      branchName: 'Café Centro',
      isActive: true,
      sucColor: null,
      imageUrl: null,
    });
    expect(result.credentials[1]).toMatchObject({
      maskedCardNumber: '9999',
      branchName: 'Comercio adherido',
      issuedAt: null,
      isActive: false,
    });
    expect(result.totalPoints).toBe(140.5);
  });

  it('keeps commerce brand color and logo when the API sends them', () => {
    const parsed = clienteCredentialsResponseSchema.parse({
      tarjetas: [
        {
          tar_id: 1,
          neg_id: 2,
          suc_id: 3,
          tar_nro: '30111222',
          tar_puntos_disponibles: 10,
          tar_fecha_emision: '2026-07-01T12:00:00Z',
          tar_activa: 1,
          suc_nom: 'Pozzo Crunch',
          suc_color: '#1AA27A',
          suc_url_foto: 'https://cdn.example.com/logo.png',
        },
      ],
    });

    const result = mapClienteCredentials(parsed);

    expect(result.credentials[0]).toMatchObject({
      sucColor: '#1AA27A',
      imageUrl: 'https://cdn.example.com/logo.png',
    });
  });

  it('handles empty or short card numbers safely', () => {
    expect(maskCredentialNumber('')).toBe('Sin número');
    expect(maskCredentialNumber('123')).toBe('123');
    expect(maskCredentialNumber('12345678')).toBe('•••• 5678');
  });
});
