import { ApiDomainError } from '@loopin/api-client';
import type { ClienteApi } from '@loopin/api-client';
import type { User } from '@firebase/auth';
import { validateClienteSession } from '../session';

function fakeUser(): User {
  return { getIdToken: jest.fn().mockResolvedValue('token-123') } as unknown as User;
}

function fakeApi(overrides: Partial<ClienteApi> = {}): ClienteApi {
  return {
    recordLogin: jest.fn().mockResolvedValue(undefined),
    validateCliente: jest.fn().mockResolvedValue(true),
    ...overrides,
  } as unknown as ClienteApi;
}

describe('validateClienteSession', () => {
  it('devuelve status cliente cuando validateCliente resuelve true', async () => {
    const user = fakeUser();
    const api = fakeApi({ validateCliente: jest.fn().mockResolvedValue(true) });

    const result = await validateClienteSession(user, api);

    expect(result).toEqual({ status: 'cliente', user });
  });

  it('llama recordLogin solo si options.recordLogin es true', async () => {
    const user = fakeUser();
    const recordLogin = jest.fn().mockResolvedValue(undefined);
    const api = fakeApi({ recordLogin });

    await validateClienteSession(user, api, { recordLogin: true });
    expect(recordLogin).toHaveBeenCalledTimes(1);

    recordLogin.mockClear();
    await validateClienteSession(user, api);
    expect(recordLogin).not.toHaveBeenCalled();
  });

  it('devuelve status forbidden cuando validateCliente resuelve false', async () => {
    const user = fakeUser();
    const api = fakeApi({ validateCliente: jest.fn().mockResolvedValue(false) });

    const result = await validateClienteSession(user, api);

    expect(result.status).toBe('forbidden');
    if (result.status === 'forbidden') {
      expect(result.user).toBe(user);
      expect(result.reason).toContain('rol cliente');
    }
  });

  it('devuelve status signed_out cuando la API responde 401', async () => {
    const user = fakeUser();
    const api = fakeApi({
      validateCliente: jest.fn().mockRejectedValue(
        new ApiDomainError({ code: 'UNAUTHENTICATED', status: 401, message: 'expired' })
      ),
    });

    const result = await validateClienteSession(user, api);

    expect(result.status).toBe('signed_out');
  });

  it('devuelve status forbidden cuando la API responde 403', async () => {
    const user = fakeUser();
    const api = fakeApi({
      validateCliente: jest.fn().mockRejectedValue(
        new ApiDomainError({ code: 'FORBIDDEN', status: 403, message: 'sin acceso' })
      ),
    });

    const result = await validateClienteSession(user, api);

    expect(result.status).toBe('forbidden');
    if (result.status === 'forbidden') {
      expect(result.reason).toBe('sin acceso');
    }
  });

  it('devuelve status error ante cualquier otro fallo', async () => {
    const user = fakeUser();
    const api = fakeApi({
      validateCliente: jest.fn().mockRejectedValue(new Error('network down')),
    });

    const result = await validateClienteSession(user, api);

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      // El texto crudo del error no llega a la pantalla.
      expect(result.reason).toBe(
        'No pudimos validar tu sesión. Intentá de nuevo en unos minutos.'
      );
    }
  });

  it('no muestra crudo un error de red ni una respuesta inesperada', async () => {
    for (const failure of [
      new TypeError('Network request failed'),
      new ApiDomainError({
        code: 'INVALID_RESPONSE',
        status: 200,
        message: 'La API devolvió una respuesta inesperada',
      }),
    ]) {
      const result = await validateClienteSession(
        fakeUser(),
        fakeApi({ validateCliente: jest.fn().mockRejectedValue(failure) })
      );
      expect(result.status).toBe('error');
      if (result.status === 'error') {
        expect(result.reason).not.toContain('API');
        expect(result.reason).not.toContain('Network');
      }
    }
  });

  it('trata una cuenta inexistente como sesión vencida', async () => {
    const result = await validateClienteSession(
      fakeUser(),
      fakeApi({
        validateCliente: jest
          .fn()
          .mockRejectedValue(Object.assign(new Error('x'), { code: 'auth/user-not-found' })),
      })
    );
    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.reason).toBe('Tu sesión venció. Iniciá sesión de nuevo.');
    }
  });

  it('traduce por código un error de Firebase', async () => {
    const user = fakeUser();
    const api = fakeApi({
      validateCliente: jest
        .fn()
        .mockRejectedValue(
          Object.assign(new Error('Firebase: Error (auth/network-request-failed).'), {
            code: 'auth/network-request-failed',
          })
        ),
    });

    const result = await validateClienteSession(user, api);

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.reason).toContain('Revisá tu conexión');
    }
  });
});
