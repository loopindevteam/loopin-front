import { describe, expect, it } from 'vitest';
import {
  createClienteCredentialRequestSchema,
  createClienteCredentialResponseSchema,
} from '@loopin/api-contracts';

describe('credential contracts', () => {
  it('accepts create credential payload and coerces numeric ids', () => {
    const request = createClienteCredentialRequestSchema.parse({
      neg_id: '10',
      suc_id: '20',
    });

    expect(request).toEqual({
      neg_id: 10,
      suc_id: 20,
    });
  });

  it('rejects unknown create credential fields', () => {
    expect(() =>
      createClienteCredentialRequestSchema.parse({
        neg_id: 10,
        suc_id: 20,
        usu_id: 'must-not-send-derived-ids',
      })
    ).toThrow();
  });

  it('accepts backend success response', () => {
    expect(
      createClienteCredentialResponseSchema.parse({
        mensaje: 'Se genero la credencial correctamente',
      }).mensaje
    ).toContain('credencial');
  });
});
