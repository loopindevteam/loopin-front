import {
  categoryFor,
  extractApiErrorMessage,
  isApiErrorCode,
  readApiErrorCode,
  readApiFieldErrors,
} from '../index';

const problem = (code: string, detail: string, extra: Record<string, unknown> = {}) => ({
  type: `urn:loopin:error:${code.toLowerCase().replace(/_/g, '-')}`,
  title: 'Título',
  status: 409,
  code,
  detail,
  instance: '/codigos/canjear',
  request_id: 'a1b2c3d4e5f6',
  ...extra,
});

describe('extractApiErrorMessage', () => {
  it('reads the Problem Details message', () => {
    expect(extractApiErrorMessage(problem('CONFLICT', 'El cupón ya se usó.'))).toBe(
      'El cupón ya se usó.'
    );
  });

  it('adds the support code to internal errors', () => {
    expect(extractApiErrorMessage(problem('INTERNAL_ERROR', 'Tuvimos un problema.'))).toBe(
      'Tuvimos un problema. Si sigue pasando, escribinos con el código a1b2c3d4e5f6.'
    );
  });

  it('keeps reading the previous shapes', () => {
    expect(extractApiErrorMessage({ detail: 'Producto no encontrado' })).toBe('Producto no encontrado');
    expect(extractApiErrorMessage({ detail: { code: 'USER_INACTIVE', mensaje: 'Dado de baja.' } })).toBe(
      'Dado de baja.'
    );
    expect(
      extractApiErrorMessage({ detail: [{ loc: ['body', 'dni'], msg: 'x' }], mensaje: 'Falta el DNI.' })
    ).toBe('Falta el DNI.');
  });

  it('does not show bodies that are not JSON', () => {
    expect(extractApiErrorMessage('Internal Server Error')).toBeUndefined();
    expect(extractApiErrorMessage(null)).toBeUndefined();
    expect(extractApiErrorMessage({ detail: { code: 'X' } })).toBeUndefined();
  });
});

describe('readApiErrorCode and readApiFieldErrors', () => {
  it('reads the code from both shapes', () => {
    expect(readApiErrorCode(problem('CARD_INACTIVE', 'x'))).toBe('CARD_INACTIVE');
    expect(readApiErrorCode({ detail: { code: 'USER_INACTIVE' } })).toBe('USER_INACTIVE');
    expect(readApiErrorCode({ detail: 'texto' })).toBeNull();
  });

  it('reads the rejected fields', () => {
    expect(
      readApiFieldErrors(
        problem('VALIDATION_ERROR', 'x', {
          errors: [
            { campo: 'usuario.usu_dni', code: 'VALIDATION_ERROR', detail: 'Falta completar el DNI.' },
            { campo: '', code: 'VALIDATION_ERROR', detail: 'sin campo' },
          ],
        })
      )
    ).toEqual([{ field: 'usuario.usu_dni', message: 'Falta completar el DNI.' }]);
  });
});

describe('categoryFor', () => {
  it('uses the backend code first and the status otherwise', () => {
    expect(categoryFor('PLAN_LIMIT_REACHED', 409)).toBe('PLAN_LIMIT_REACHED');
    expect(categoryFor('PLAN_FEATURE_NOT_AVAILABLE', 403)).toBe('FEATURE_NOT_INCLUDED');
    expect(categoryFor('RECENT_LOGIN_REQUIRED', 401)).toBe('UNAUTHENTICATED');
    expect(categoryFor('CARD_INACTIVE', 409)).toBe('CONFLICT');
    expect(categoryFor(null, 404)).toBe('NOT_FOUND');
    expect(categoryFor(null, 500)).toBe('UNKNOWN');
  });

  it('exports the backend catalog', () => {
    expect(isApiErrorCode('TYC_VERSION_OUTDATED')).toBe(true);
    expect(isApiErrorCode('OTRO')).toBe(false);
  });
});
