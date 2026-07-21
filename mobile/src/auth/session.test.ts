import { describe, expect, it, vi } from 'vitest';
import { ApiDomainError } from '@loopin/api-client';
import type { User } from 'firebase/auth';
import { validateClienteSession } from './session';

function makeUser(overrides: Partial<User> = {}): User {
  return {
    emailVerified: true,
    getIdToken: vi.fn(async () => 'token'),
    ...overrides,
  } as unknown as User;
}

describe('validateClienteSession', () => {
  it('routes 404 login to onboarding (forbidden profile reason)', async () => {
    const api = {
      recordLogin: vi.fn(async () => {
        throw new ApiDomainError({
          code: 'NOT_FOUND',
          status: 404,
          message: 'Usuario no encontrado',
        });
      }),
      validateCliente: vi.fn(),
    };

    const result = await validateClienteSession(makeUser(), api as never);

    expect(result.status).toBe('forbidden');
    if (result.status === 'forbidden') {
      expect(result.reason).toMatch(/perfil cliente/i);
    }
    expect(api.validateCliente).not.toHaveBeenCalled();
  });

  it('routes ACCOUNT_INACTIVE to inactive (not onboarding)', async () => {
    const api = {
      recordLogin: vi.fn(async () => {
        throw new ApiDomainError({
          code: 'ACCOUNT_INACTIVE',
          status: 403,
          message: 'La cuenta se encuentra desactivada',
        });
      }),
      validateCliente: vi.fn(),
    };

    const result = await validateClienteSession(makeUser(), api as never);

    expect(result.status).toBe('inactive');
    expect(api.validateCliente).not.toHaveBeenCalled();
  });

  it('continues to role check after successful login', async () => {
    const api = {
      recordLogin: vi.fn(async () => ({ mensaje: 'ok' })),
      validateCliente: vi.fn(async () => true),
    };

    const result = await validateClienteSession(makeUser(), api as never);

    expect(result.status).toBe('cliente');
    expect(api.recordLogin).toHaveBeenCalled();
    expect(api.validateCliente).toHaveBeenCalled();
  });
});
