import { describe, expect, it, vi } from 'vitest';
import { ApiDomainError } from '@loopin/api-client';
import type { User } from 'firebase/auth';
import { validateMobileSession } from './session';

function makeUser(overrides: Partial<User> = {}): User {
  return {
    emailVerified: true,
    getIdToken: vi.fn(async () => 'token'),
    ...overrides,
  } as unknown as User;
}

const fakeAuthApi = { resolveRole: vi.fn(async () => undefined) };

describe('validateMobileSession', () => {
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

    const result = await validateMobileSession(makeUser(), api as never, fakeAuthApi as never);

    expect(result.status).toBe('forbidden');
    if (result.status === 'forbidden') {
      expect(result.reason).toMatch(/completá tu registro/i);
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

    const result = await validateMobileSession(makeUser(), api as never, fakeAuthApi as never);

    expect(result.status).toBe('inactive');
    expect(api.validateCliente).not.toHaveBeenCalled();
  });

  it('continues to role check after successful login', async () => {
    const api = {
      recordLogin: vi.fn(async () => ({ mensaje: 'ok' })),
      validateCliente: vi.fn(async () => true),
      getTerminosEstado: vi.fn(async () => ({
        mensaje: 'ok',
        data: {
          version_actual: '1.0.0',
          url_documento: 'https://example.com/tyc.pdf',
          fecha_publicacion: '2026-07-28T00:00:00',
          version_aceptada: '1.0.0',
          fecha_aceptacion: '2026-07-28T10:00:00',
          vigente: true,
          requiere_aceptacion: false,
        },
      })),
    };

    const result = await validateMobileSession(makeUser(), api as never, fakeAuthApi as never);

    expect(result.status).toBe('cliente');
    expect(api.recordLogin).toHaveBeenCalled();
    expect(api.validateCliente).toHaveBeenCalled();
    expect(api.getTerminosEstado).toHaveBeenCalled();
  });

  it('routes requiere_aceptacion to needs_tyc', async () => {
    const api = {
      recordLogin: vi.fn(async () => ({ mensaje: 'ok' })),
      validateCliente: vi.fn(async () => true),
      getTerminosEstado: vi.fn(async () => ({
        mensaje: 'ok',
        data: {
          version_actual: '1.1.0',
          url_documento: 'https://example.com/tyc.pdf',
          fecha_publicacion: '2026-07-28T00:00:00',
          version_aceptada: null,
          fecha_aceptacion: null,
          vigente: false,
          requiere_aceptacion: true,
        },
      })),
    };

    const result = await validateMobileSession(makeUser(), api as never, fakeAuthApi as never);

    expect(result.status).toBe('needs_tyc');
    if (result.status === 'needs_tyc') {
      expect(result.terminos.version_actual).toBe('1.1.0');
    }
  });

  it('resolves encargado role when not a cliente', async () => {
    const api = {
      recordLogin: vi.fn(async () => {
        throw new ApiDomainError({ code: 'FORBIDDEN', status: 403, message: 'No es cliente' });
      }),
      validateCliente: vi.fn(async () => false),
    };
    const authApi = { resolveRole: vi.fn(async () => 'encargado' as const) };

    const result = await validateMobileSession(makeUser(), api as never, authApi as never);

    expect(result.status).toBe('encargado');
    if (result.status === 'encargado') {
      expect(result.role).toBe('encargado');
    }
  });
});
