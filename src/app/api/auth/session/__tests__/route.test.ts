import type { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/auth/session/route';
import { resolveApiAccess } from '@/lib/server/auth/resolveApiRole';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    clearSessionCookies,
    readSessionFromCookies,
    setSessionCookies,
} from '@/lib/server/auth/session-cookie';
import { ApiHttpError } from '@/types/api-error';
import { logger } from '@/utils/logger';

// NextResponse mínimo: la suite corre en jsdom y solo importa status y body.
jest.mock('next/server', () => ({
    NextResponse: {
        json: (body: unknown, init?: { status?: number }) => ({
            status: init?.status ?? 200,
            json: async () => body,
        }),
    },
}));
jest.mock('@/lib/server/auth/resolveApiRole', () => ({
    resolveApiAccess: jest.fn(),
}));
jest.mock('@/lib/auth/encargadoSetup', () => ({
    getEncargadoSetupStatus: jest.fn(),
}));
jest.mock('@/lib/server/api/serverFetch', () => ({
    serverFetch: jest.fn(),
}));
jest.mock('@/lib/server/auth/session-cookie', () => ({
    clearSessionCookies: jest.fn(),
    readSessionFromCookies: jest.fn(),
    setSessionCookies: jest.fn(),
}));
jest.mock('@/lib/server/auth/jwt', () => ({
    isJwtExpired: () => false,
    getJwtEmail: () => 'user@test.com',
}));
jest.mock('@/utils/logger', () => ({
    logger: { error: jest.fn(), warn: jest.fn() },
}));

const mockedAccess = resolveApiAccess as jest.MockedFunction<typeof resolveApiAccess>;
const mockedSetup = getEncargadoSetupStatus as jest.MockedFunction<typeof getEncargadoSetupStatus>;
const mockedServerFetch = serverFetch as jest.MockedFunction<typeof serverFetch>;

const PROFILE = { usuario: { usu_id: 'uid' } };

const APP_ORIGIN = 'https://loopin.test';

/** POST como lo manda la app: el navegador marca `Sec-Fetch-Site: same-origin`. */
function postSession(body: unknown, headers: Record<string, string> = { 'sec-fetch-site': 'same-origin' }) {
    return POST({
        headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
        nextUrl: { origin: APP_ORIGIN },
        json: async () => body,
    } as unknown as NextRequest);
}

describe('POST /api/auth/session', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('passes the register track and loads profile and setup together for an encargado', async () => {
        mockedAccess.mockResolvedValue({ userExists: true, role: 'encargado' });
        mockedServerFetch.mockResolvedValue(PROFILE as never);
        mockedSetup.mockResolvedValue('manager_only');

        const response = await postSession({ token: 'tok', registerTrack: 'encargado' });

        expect(mockedAccess).toHaveBeenCalledWith('tok', { registerTrack: 'encargado' });
        expect(mockedSetup).toHaveBeenCalledWith('tok', undefined, { roleVerified: true });
        expect(await response.json()).toEqual({
            ok: true,
            userExists: true,
            role: 'encargado',
            profile: PROFILE,
            profileUnavailable: false,
            userEmail: 'user@test.com',
            encargadoSetup: 'manager_only',
        });
        expect(setSessionCookies).toHaveBeenCalledWith('tok', {
            role: 'encargado',
            profile: PROFILE,
            userEmail: 'user@test.com',
            encargadoSetup: 'manager_only',
        });
    });

    it('does not ask for the setup when the user is not an encargado', async () => {
        mockedAccess.mockResolvedValue({ userExists: true, role: 'cliente' });
        mockedServerFetch.mockResolvedValue(PROFILE as never);

        const response = await postSession({ token: 'tok' });

        expect(mockedSetup).not.toHaveBeenCalled();
        expect(await response.json()).toMatchObject({ role: 'cliente', profile: PROFILE });
    });

    it('flags profileUnavailable when the profile request fails with 5xx', async () => {
        mockedAccess.mockResolvedValue({ userExists: true, role: 'cliente' });
        mockedServerFetch.mockRejectedValue(new ApiHttpError('down', 503, { detail: 'down' }));

        const body = await (await postSession({ token: 'tok' })).json();

        expect(body).toMatchObject({ ok: true, role: 'cliente', profileUnavailable: true });
        expect(body.profile).toBeUndefined();
    });

    it('does not flag profileUnavailable when the profile is missing (4xx)', async () => {
        mockedAccess.mockResolvedValue({ userExists: true, role: 'cliente' });
        mockedServerFetch.mockRejectedValue(new ApiHttpError('nope', 404, { detail: 'nope' }));

        const body = await (await postSession({ token: 'tok' })).json();

        expect(body).toMatchObject({ ok: true, profileUnavailable: false });
    });

    it('asks for the profile while the role is still being resolved', async () => {
        let resolveAccess!: (value: { userExists: boolean; role: 'cliente' }) => void;
        mockedAccess.mockReturnValue(new Promise((resolve) => { resolveAccess = resolve; }));
        mockedServerFetch.mockResolvedValue(PROFILE as never);

        const pending = postSession({ token: 'tok' });
        await Promise.resolve();
        await Promise.resolve();
        expect(mockedServerFetch).toHaveBeenCalledWith('/usuarios/ver_perfil', expect.anything());

        resolveAccess({ userExists: true, role: 'cliente' });
        expect(await (await pending).json()).toMatchObject({ role: 'cliente', profile: PROFILE });
    });

    it('drops the profile of a missing user without logging its error', async () => {
        mockedAccess.mockResolvedValue({ userExists: false, role: undefined });
        mockedServerFetch.mockRejectedValue(new ApiHttpError('nope', 404, { detail: 'nope' }));

        const body = await (await postSession({ token: 'tok' })).json();

        expect(body).toMatchObject({ ok: true, userExists: false, profileUnavailable: false });
        expect(body.role).toBeUndefined();
        expect(body.profile).toBeUndefined();
        expect(logger.error).not.toHaveBeenCalled();
        expect(setSessionCookies).toHaveBeenCalledWith('tok', {
            role: undefined,
            profile: undefined,
            userEmail: 'user@test.com',
            encargadoSetup: undefined,
        });
    });

    it('clears the cookies on an invalid token', async () => {
        mockedAccess.mockRejectedValue(new ApiHttpError('unauthorized', 401, { detail: 'unauthorized' }));

        const response = await postSession({ token: 'tok' });

        expect(response.status).toBe(401);
        expect(clearSessionCookies).toHaveBeenCalled();
    });

    it('answers 502 when the API is unreachable', async () => {
        mockedAccess.mockRejectedValue(new Error('API unreachable while resolving role'));

        const response = await postSession({ token: 'tok' });

        expect(response.status).toBe(502);
        expect(setSessionCookies).not.toHaveBeenCalled();
    });

    it('passes the backend maintenance message as detail', async () => {
        mockedAccess.mockRejectedValue(
            new ApiHttpError('Servicio temporalmente en mantenimiento', 503, {
                detail: 'Servicio temporalmente en mantenimiento',
            })
        );

        const response = await postSession({ token: 'tok' });

        expect(response.status).toBe(502);
        expect(await response.json()).toEqual({
            error: 'session validation failed',
            detail: 'Servicio temporalmente en mantenimiento',
        });
    });

    it('omits a detail that is not meant for the user', async () => {
        mockedAccess.mockRejectedValue(new ApiHttpError('HTTP 503', 503, { detail: 'HTTP 503' }));

        const body = await (await postSession({ token: 'tok' })).json();

        expect(body).toEqual({ error: 'session validation failed' });
    });

    it('rejects a role supplied by the browser', async () => {
        const response = await postSession({ token: 'tok', role: 'admin' });

        expect(response.status).toBe(400);
        expect(mockedAccess).not.toHaveBeenCalled();
    });

    it('rejects a post from another site before reading the token', async () => {
        const response = await postSession({ token: 'tok' }, { 'sec-fetch-site': 'cross-site' });

        expect(response.status).toBe(403);
        expect(mockedAccess).not.toHaveBeenCalled();
        expect(setSessionCookies).not.toHaveBeenCalled();
    });

    it('accepts the app origin when the browser does not send Sec-Fetch-Site', async () => {
        mockedAccess.mockResolvedValue({ userExists: true, role: 'cliente' });
        mockedServerFetch.mockResolvedValue(PROFILE as never);

        const response = await postSession({ token: 'tok' }, { origin: APP_ORIGIN });

        expect(response.status).toBe(200);
    });
});

describe('GET /api/auth/session', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('keeps the session without profile when the profile request fails', async () => {
        (readSessionFromCookies as jest.Mock).mockResolvedValue({
            token: 'tok',
            role: 'cliente',
            userEmail: 'user@test.com',
        });
        mockedServerFetch.mockRejectedValue(new ApiHttpError('down', 503, { detail: 'down' }));

        const body = await (await GET()).json();

        expect(body).toMatchObject({ authenticated: true, role: 'cliente' });
        expect(body.profile).toBeUndefined();
    });
});
