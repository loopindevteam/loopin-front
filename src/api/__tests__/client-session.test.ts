import { ApiClient } from '@/api/client';
import { auth } from '@/auth/firebase';
import { clearServerSession } from '@/lib/auth/syncServerSession';

jest.mock('@/auth/firebase', () => ({
    auth: {
        authStateReady: jest.fn().mockResolvedValue(undefined),
        currentUser: null,
    },
}));

jest.mock('@/lib/auth/syncServerSession', () => ({
    clearServerSession: jest.fn().mockResolvedValue(undefined),
}));

const mockedAuth = auth as unknown as { currentUser: unknown };

function sessionExpiredResponse(): Response {
    return new Response(
        JSON.stringify({
            type: 'urn:loopin:error:unauthenticated',
            title: 'Sesión vencida',
            status: 401,
            code: 'UNAUTHENTICATED',
            detail: 'Tu sesión venció. Iniciá sesión de nuevo.',
        }),
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } }
    );
}

function userWithToken() {
    return {
        getIdToken: jest.fn().mockResolvedValue('token-firebase'),
        getIdTokenResult: jest.fn().mockResolvedValue({
            expirationTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        }),
    };
}

describe('ApiClient ante un 401', () => {
    const originalFetch = global.fetch;

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn().mockImplementation(async () => sessionExpiredResponse());
    });

    afterEach(() => {
        global.fetch = originalFetch;
        mockedAuth.currentUser = null;
    });

    it('borra la sesión del server si el request salió con token', async () => {
        mockedAuth.currentUser = userWithToken();

        await expect(new ApiClient('https://api.test').get('/recurso')).rejects.toMatchObject({
            status: 401,
        });
        await expect(
            new ApiClient('https://api.test').postFormData('/recurso', new FormData())
        ).rejects.toMatchObject({ status: 401 });

        expect(clearServerSession).toHaveBeenCalledTimes(2);
    });

    it('no la borra si el request salió sin token', async () => {
        // Sin usuario, o con el refresh del token caído: el 401 no dice nada
        // de la sesión del server.
        const failingRefresh = userWithToken();
        failingRefresh.getIdToken.mockRejectedValue(new Error('network-request-failed'));

        for (const user of [null, failingRefresh]) {
            mockedAuth.currentUser = user;

            await expect(new ApiClient('https://api.test').get('/recurso')).rejects.toMatchObject({
                status: 401,
            });
            await expect(
                new ApiClient('https://api.test').postFormData('/recurso', new FormData())
            ).rejects.toMatchObject({ status: 401 });
        }

        expect(clearServerSession).not.toHaveBeenCalled();
    });
});
