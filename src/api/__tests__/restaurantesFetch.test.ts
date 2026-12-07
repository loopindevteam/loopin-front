import { getComecioByEncargado } from '@/api/restaurantesFetch';
import { ApiHttpError, messageForHttpStatus } from '@/types/api-error';
import { apiProblem } from '@/test-utils/apiProblem';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

function fakeResponse(status: number, json: () => Promise<unknown>) {
    return {
        ok: status >= 200 && status < 300,
        status,
        json,
        headers: { get: () => null },
    } as unknown as Response;
}

describe('getComecioByEncargado', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it('explains a proxy error without JSON by its status', async () => {
        global.fetch = jest.fn().mockResolvedValue(
            fakeResponse(502, () => Promise.reject(new SyntaxError('Unexpected token <')))
        );

        const error = await getComecioByEncargado('token').catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiHttpError);
        expect(error).toMatchObject({
            status: 502,
            apiCode: null,
            message: messageForHttpStatus(502),
        });
    });

    it('keeps the detail and code of a Problem Details error', async () => {
        const body = apiProblem(404, 'ENCARGADO_SETUP_PENDING', 'Terminá de registrar tu comercio.');
        global.fetch = jest.fn().mockResolvedValue(fakeResponse(404, () => Promise.resolve(body)));

        const error = await getComecioByEncargado('token').catch((e: unknown) => e);

        expect(error).toMatchObject({
            status: 404,
            apiCode: 'ENCARGADO_SETUP_PENDING',
            message: 'Terminá de registrar tu comercio.',
        });
    });

    it('returns the body of a successful response', async () => {
        const body = { mensaje: 'ok', sucursal: { suc_id: 1 } };
        global.fetch = jest.fn().mockResolvedValue(fakeResponse(200, () => Promise.resolve(body)));

        await expect(getComecioByEncargado('token')).resolves.toEqual(body);
    });
});
