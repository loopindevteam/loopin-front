import { resolveApiAccess, resolveApiRole } from '@/lib/server/auth/resolveApiRole';
import { ApiHttpError } from '@/types/api-error';
import { serverFetch } from '@/lib/server/api/serverFetch';

jest.mock('@/lib/server/api/serverFetch', () => ({
    serverFetch: jest.fn(),
}));

const mockedServerFetch = serverFetch as jest.MockedFunction<typeof serverFetch>;

type Answer = boolean | Error;

/** Las consultas van en paralelo: el mock responde por path, no por orden. */
function answer(byPath: Record<string, Answer>) {
    mockedServerFetch.mockImplementation(async (path: string) => {
        const value = byPath[path] ?? false;
        if (value instanceof Error) throw value;
        return value as never;
    });
}

function calledPaths(): string[] {
    return mockedServerFetch.mock.calls.map(([path]) => path);
}

describe('resolveApiAccess', () => {
    const token = 'tok';

    beforeEach(() => {
        mockedServerFetch.mockReset();
    });

    it('runs validate and every role probe in parallel', async () => {
        answer({ '/usuarios/validate': true, '/usuarios/validate_cliente': true });

        await expect(resolveApiAccess(token)).resolves.toEqual({
            userExists: true,
            role: 'cliente',
        });
        expect(calledPaths().sort()).toEqual([
            '/usuarios/validate',
            '/usuarios/validate_admin',
            '/usuarios/validate_cliente',
            '/usuarios/validate_encargado',
            '/usuarios/validate_negocio',
        ]);
    });

    it('keeps the role priority of the sequential version', async () => {
        answer({
            '/usuarios/validate': true,
            '/usuarios/validate_admin': true,
            '/usuarios/validate_cliente': true,
        });
        await expect(resolveApiAccess(token)).resolves.toMatchObject({ role: 'admin' });

        answer({
            '/usuarios/validate': true,
            '/usuarios/validate_encargado': true,
            '/usuarios/validate_negocio': true,
        });
        await expect(resolveApiAccess(token)).resolves.toMatchObject({ role: 'encargado' });
    });

    it('resolves operativo when only validate_negocio is true', async () => {
        answer({ '/usuarios/validate': true, '/usuarios/validate_negocio': true });
        await expect(resolveApiAccess(token)).resolves.toMatchObject({ role: 'operativo' });
    });

    it('with the cliente track only probes cliente: an encargado gets no role', async () => {
        answer({ '/usuarios/validate': true, '/usuarios/validate_encargado': true });

        await expect(
            resolveApiAccess(token, { registerTrack: 'cliente' })
        ).resolves.toEqual({ userExists: true, role: undefined });
        expect(calledPaths().sort()).toEqual([
            '/usuarios/validate',
            '/usuarios/validate_cliente',
        ]);
    });

    it('with the encargado track resolves operativo and never probes admin', async () => {
        answer({ '/usuarios/validate': true, '/usuarios/validate_negocio': true });

        await expect(
            resolveApiAccess(token, { registerTrack: 'encargado' })
        ).resolves.toEqual({ userExists: true, role: 'operativo' });
        expect(calledPaths()).not.toContain('/usuarios/validate_admin');
    });

    it('reports a missing user when validate is false, even if a probe says true', async () => {
        answer({ '/usuarios/validate': false, '/usuarios/validate_cliente': true });
        await expect(resolveApiAccess(token)).resolves.toEqual({
            userExists: false,
            role: undefined,
        });
    });

    it('treats a 404 from validate as a missing user', async () => {
        answer({
            '/usuarios/validate': new ApiHttpError('not found', 404, { detail: 'not found' }),
        });
        await expect(resolveApiAccess(token)).resolves.toEqual({
            userExists: false,
            role: undefined,
        });
    });

    it('rethrows 401 from validate', async () => {
        answer({
            '/usuarios/validate': new ApiHttpError('unauthorized', 401, { detail: 'unauthorized' }),
        });
        await expect(resolveApiAccess(token)).rejects.toMatchObject({ status: 401 });
    });

    it('resolves the role when validate fails with network but a probe succeeds', async () => {
        answer({
            '/usuarios/validate': new Error('API timeout'),
            '/usuarios/validate_admin': new TypeError('Failed to fetch'),
            '/usuarios/validate_cliente': true,
        });
        await expect(resolveApiAccess(token)).resolves.toEqual({
            userExists: true,
            role: 'cliente',
        });
    });

    it('throws when validate fails and no probe confirms a role', async () => {
        answer({ '/usuarios/validate': new Error('API timeout') });
        await expect(resolveApiAccess(token)).rejects.toThrow('API unreachable');
    });

    it('rethrows a 5xx from validate (maintenance) so its detail reaches the user', async () => {
        const maintenance = new ApiHttpError('Servicio temporalmente en mantenimiento', 503, {
            detail: 'Servicio temporalmente en mantenimiento',
        });
        answer({ '/usuarios/validate': maintenance });

        await expect(resolveApiAccess(token)).rejects.toBe(maintenance);
    });
});

describe('resolveApiRole', () => {
    beforeEach(() => {
        mockedServerFetch.mockReset();
    });

    it('returns only the role', async () => {
        answer({ '/usuarios/validate': true, '/usuarios/validate_cliente': true });
        await expect(resolveApiRole('tok')).resolves.toBe('cliente');
    });

    it('returns undefined when validate says user missing', async () => {
        answer({ '/usuarios/validate': false });
        await expect(resolveApiRole('tok')).resolves.toBeUndefined();
    });
});
