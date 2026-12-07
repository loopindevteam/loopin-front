import {
    clearEncargadoSetupStatusCache,
    encargadoPathForSetupStatus,
    ENCARGADO_REGISTER_STEP2,
    ENCARGADO_REGISTER_STEP3,
    getEncargadoSetupStatus,
    isEncargadoBusinessAlreadyExistsError,
    isEncargadoDashboardNotReadyError,
    isEncargadoPanelReady,
} from '@/lib/auth/encargadoSetup';
import { ApiDomainError } from '@/types/api/domain-error';
import { ApiHttpError } from '@/types/api-error';

describe('encargadoPathForSetupStatus', () => {
    it('sends to step2 when encargado is not registered', () => {
        expect(encargadoPathForSetupStatus('none')).toBe(ENCARGADO_REGISTER_STEP2);
    });

    it('sends to step3 when manager exists but business is missing', () => {
        expect(encargadoPathForSetupStatus('manager_only')).toBe(
            ENCARGADO_REGISTER_STEP3
        );
    });

    it('returns null when setup is complete', () => {
        expect(encargadoPathForSetupStatus('complete')).toBeNull();
    });
});

describe('isEncargadoPanelReady', () => {
    it('allows operativo without setup flag', () => {
        expect(isEncargadoPanelReady('operativo', undefined)).toBe(true);
    });

    it('blocks encargado until business setup is complete', () => {
        expect(isEncargadoPanelReady('encargado', 'manager_only')).toBe(false);
        expect(isEncargadoPanelReady('encargado', 'complete')).toBe(true);
    });
});

describe('isEncargadoDashboardNotReadyError', () => {
    it('does not read the text of a 404 without code', () => {
        const error = new ApiHttpError('Encargado no encontrado', 404, {
            detail: 'Encargado no encontrado',
        });
        expect(isEncargadoDashboardNotReadyError(error)).toBe(false);
    });

    it('ignores unrelated 404 errors', () => {
        const error = new ApiHttpError('Not found', 404, { detail: 'Cupón no encontrado' });
        expect(isEncargadoDashboardNotReadyError(error)).toBe(false);
    });

    it('decides by the back code, without depending on the text', () => {
        const pending = new ApiHttpError('Terminá de registrar tu comercio.', 404, { type: 'urn:loopin:error:x', title: 't', status: 404, code: 'ENCARGADO_SETUP_PENDING', detail: 'Terminá de registrar tu comercio.' });
        const other = new ApiHttpError('Encargado no encontrado', 404, { type: 'urn:loopin:error:x', title: 't', status: 404, code: 'USER_NOT_REGISTERED', detail: 'Encargado no encontrado' });

        expect(isEncargadoDashboardNotReadyError(pending)).toBe(true);
        expect(isEncargadoDashboardNotReadyError(other)).toBe(false);
    });

    it('also recognizes a domain error with the code', () => {
        const domain = (apiCode: string) =>
            new ApiDomainError({ code: 'NOT_FOUND', message: 'x', status: 404, apiCode });

        expect(isEncargadoDashboardNotReadyError(domain('ENCARGADO_SETUP_PENDING'))).toBe(true);
        expect(isEncargadoDashboardNotReadyError(domain('USER_NOT_REGISTERED'))).toBe(false);
    });
});

describe('isEncargadoBusinessAlreadyExistsError', () => {
    it('decides by the back code when the action sends one', () => {
        const exists = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'Tu cuenta ya tiene un comercio registrado.',
            status: 400,
            apiCode: 'BUSINESS_ALREADY_EXISTS',
        });
        const otherError = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'El negocio existente no se puede editar.',
            status: 400,
            apiCode: 'INVALID_ADDRESS',
        });

        expect(isEncargadoBusinessAlreadyExistsError(exists)).toBe(true);
        expect(isEncargadoBusinessAlreadyExistsError(otherError)).toBe(false);
    });

    it('does not read the text', () => {
        for (const apiCode of ['BAD_REQUEST', null]) {
            const error = new ApiDomainError({
                code: 'VALIDATION_ERROR',
                message: 'El encargado ya tiene un negocio asignado',
                status: 400,
                apiCode,
            });
            expect(isEncargadoBusinessAlreadyExistsError(error)).toBe(false);
        }
    });
});

describe('getEncargadoSetupStatus', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
        global.fetch = originalFetch;
        clearEncargadoSetupStatusCache();
    });

    it('stays manager_only when validate_negocio is true but sucursal is missing', async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes('/usuarios/validate_encargado')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            if (url.includes('/encargado_sucursal/sucursal')) {
                return new Response(JSON.stringify({ sucursal: null }), { status: 200 });
            }
            if (url.includes('/usuarios/validate_negocio')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            return new Response('not found', { status: 404 });
        }) as typeof fetch;

        await expect(getEncargadoSetupStatus('token', 'https://api.test')).resolves.toBe(
            'manager_only'
        );
    });

    it('marks manager_only when neither sucursal nor negocio exist', async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes('/usuarios/validate_encargado')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            if (url.includes('/encargado_sucursal/sucursal')) {
                return new Response(JSON.stringify({ sucursal: null }), { status: 200 });
            }
            return new Response('not found', { status: 404 });
        }) as typeof fetch;

        await expect(getEncargadoSetupStatus('token', 'https://api.test')).resolves.toBe(
            'manager_only'
        );
    });

    it('marks complete when sucursal has valid id', async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes('/usuarios/validate_encargado')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            if (url.endsWith('/encargado_sucursal/sucursal')) {
                return new Response(
                    JSON.stringify({ sucursal: { suc_id: 42 } }),
                    { status: 200 }
                );
            }
            return new Response('not found', { status: 404 });
        }) as typeof fetch;

        await expect(getEncargadoSetupStatus('token', 'https://api.test')).resolves.toBe(
            'complete'
        );
    });

    it('marks complete when sucursal endpoint returns data without suc_id', async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes('/usuarios/validate_encargado')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            if (url.endsWith('/encargado_sucursal/sucursal')) {
                return new Response(
                    JSON.stringify({
                        sucursal: { suc_nom: 'Centro', suc_dir: 'Calle 123' },
                    }),
                    { status: 200 }
                );
            }
            return new Response('not found', { status: 404 });
        }) as typeof fetch;

        await expect(getEncargadoSetupStatus('token', 'https://api.test')).resolves.toBe(
            'complete'
        );
    });

    it('marks complete when sucursal endpoint lacks suc_id but encargado has suc_id', async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes('/usuarios/validate_encargado')) {
                return new Response(JSON.stringify(true), { status: 200 });
            }
            if (url.endsWith('/encargado_sucursal/sucursal')) {
                return new Response(JSON.stringify({ sucursal: null }), { status: 200 });
            }
            if (url.endsWith('/encargado_sucursal')) {
                return new Response(
                    JSON.stringify({ encargado: { suc_id: 7, neg_id: 3 } }),
                    { status: 200 }
                );
            }
            return new Response('not found', { status: 404 });
        }) as typeof fetch;

        await expect(getEncargadoSetupStatus('token', 'https://api.test')).resolves.toBe(
            'complete'
        );
    });

    it('skips validate_encargado when the caller already verified the role', async () => {
        const fetchMock = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.endsWith('/encargado_sucursal/sucursal')) {
                return new Response(
                    JSON.stringify({ sucursal: { suc_id: 42 } }),
                    { status: 200 }
                );
            }
            return new Response('not found', { status: 404 });
        });
        global.fetch = fetchMock as typeof fetch;

        await expect(
            getEncargadoSetupStatus('token', 'https://api.test', { roleVerified: true })
        ).resolves.toBe('complete');
        expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
            'https://api.test/encargado_sucursal/sucursal',
        ]);
    });
});
