import { syncServerSession } from '@/lib/auth/syncServerSession';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn(), warn: jest.fn() } }));

describe('syncServerSession', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
        global.fetch = originalFetch;
    });

    function respondWith(body: string, status: number) {
        const fetchMock = jest.fn(async () => new Response(body, { status }));
        global.fetch = fetchMock as typeof fetch;
        return fetchMock;
    }

    it('sends the register track and parses the new fields', async () => {
        const fetchMock = respondWith(
            JSON.stringify({ ok: true, userExists: false, profileUnavailable: false }),
            200
        );

        await expect(
            syncServerSession({ token: 'tok' }, { registerTrack: 'cliente' })
        ).resolves.toMatchObject({ ok: true, status: 200, userExists: false });

        const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
        expect(JSON.parse(String(init.body))).toEqual({ token: 'tok', registerTrack: 'cliente' });
    });

    it('omits the track from the body when there is none', async () => {
        const fetchMock = respondWith(JSON.stringify({ ok: true }), 200);

        await syncServerSession({ token: 'tok' });

        const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
        expect(JSON.parse(String(init.body))).toEqual({ token: 'tok' });
    });

    it('returns the error detail with the status', async () => {
        respondWith(JSON.stringify({ detail: 'Servicio temporalmente en mantenimiento' }), 502);

        await expect(syncServerSession({ token: 'tok' })).resolves.toEqual({
            ok: false,
            status: 502,
            detail: 'Servicio temporalmente en mantenimiento',
        });
    });

    it('keeps the status when the error body is not JSON (proxy 502)', async () => {
        respondWith('<html>Bad gateway</html>', 502);

        await expect(syncServerSession({ token: 'tok' })).resolves.toEqual({
            ok: false,
            status: 502,
            detail: undefined,
        });
    });
});
