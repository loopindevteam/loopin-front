import { z } from 'zod';
import { ApiClient } from '../client';
import { ApiDomainError } from '../errors';

function fakeFetch(status: number, body: unknown, headers: Record<string, string> = {}) {
  return jest.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  })) as unknown as typeof fetch;
}

async function requestError(fetchImpl: typeof fetch): Promise<ApiDomainError> {
  const client = new ApiClient({ baseUrl: 'https://api.test', fetchImpl });
  try {
    await client.get('/codigos', z.object({}));
  } catch (error) {
    return error as ApiDomainError;
  }
  throw new Error('La request no falló');
}

describe('ApiClient errors', () => {
  it('reads Problem Details into the domain error', async () => {
    const error = await requestError(
      fakeFetch(409, {
        type: 'urn:loopin:error:plan-limit-reached',
        title: 'Límite del plan alcanzado',
        status: 409,
        code: 'PLAN_LIMIT_REACHED',
        detail: 'Alcanzaste el límite de tu plan.',
        instance: '/codigos',
        request_id: 'a1b2c3d4e5f6',
        params: { limite_codigo: 'cupones_puntos_activos_max' },
        errors: [{ campo: 'cod_pun_nombre', code: 'PLAN_LIMIT_REACHED', detail: 'Elegí otro nombre.' }],
      })
    );

    expect(error).toBeInstanceOf(ApiDomainError);
    expect(error).toMatchObject({
      code: 'PLAN_LIMIT_REACHED',
      apiCode: 'PLAN_LIMIT_REACHED',
      status: 409,
      message: 'Alcanzaste el límite de tu plan.',
      params: { limite_codigo: 'cupones_puntos_activos_max' },
      fieldErrors: [{ field: 'cod_pun_nombre', message: 'Elegí otro nombre.' }],
      requestId: 'a1b2c3d4e5f6',
    });
  });

  it('keeps reading the previous typed detail', async () => {
    const error = await requestError(
      fakeFetch(409, { detail: { code: 'USER_INACTIVE', mensaje: 'El cliente se dio de baja.' } })
    );

    expect(error).toMatchObject({
      code: 'CONFLICT',
      apiCode: 'USER_INACTIVE',
      message: 'El cliente se dio de baja.',
    });
  });

  it('uses a generic message and the header request id for a body that is not JSON', async () => {
    const error = await requestError(
      fakeFetch(502, '<html>Bad Gateway</html>', { 'x-request-id': 'req-12345678' })
    );

    expect(error).toMatchObject({
      code: 'PAYMENT_PROVIDER_ERROR',
      apiCode: null,
      message:
        'Tuvimos un problema y no pudimos completar la operación. Intentá de nuevo en unos minutos.',
      requestId: 'req-12345678',
    });
  });
});
