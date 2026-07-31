import { describe, expect, it } from 'vitest';
import { ApiDomainError, extractMessage, resolveApiErrorCode } from '@loopin/api-client';

describe('api-client error parsing', () => {
  it('maps nested detail.code ACCOUNT_INACTIVE', () => {
    const data = {
      detail: {
        code: 'ACCOUNT_INACTIVE',
        mensaje: 'La cuenta se encuentra desactivada',
        puede_reactivar: true,
      },
    };

    expect(resolveApiErrorCode(403, data)).toBe('ACCOUNT_INACTIVE');
    expect(extractMessage(data)).toBe('La cuenta se encuentra desactivada');
  });

  it('maps RECENT_LOGIN_REQUIRED and USER_INACTIVE', () => {
    expect(
      resolveApiErrorCode(401, {
        detail: {
          code: 'RECENT_LOGIN_REQUIRED',
          mensaje: 'Debes volver a iniciar sesion para reactivar la cuenta',
        },
      })
    ).toBe('RECENT_LOGIN_REQUIRED');

    expect(
      resolveApiErrorCode(409, {
        detail: {
          code: 'USER_INACTIVE',
          mensaje: 'El cliente se encuentra dado de baja',
        },
      })
    ).toBe('USER_INACTIVE');
  });

  it('falls back to status mapping when code is unknown', () => {
    expect(resolveApiErrorCode(503, { detail: 'cache sync failed' })).toBe(
      'SERVICE_UNAVAILABLE'
    );
    expect(extractMessage({ detail: 'cache sync failed' })).toBe('cache sync failed');
  });

  it('builds ApiDomainError with typed code', () => {
    const error = new ApiDomainError({
      code: 'ACCOUNT_INACTIVE',
      status: 403,
      message: 'La cuenta se encuentra desactivada',
    });
    expect(error.code).toBe('ACCOUNT_INACTIVE');
    expect(error.status).toBe(403);
  });
});
