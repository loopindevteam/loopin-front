import { validateUserRoleForTrack } from '@/lib/auth/validateUserRoleForTrack';

describe('validateUserRoleForTrack', () => {
    const token = 'test-token';
    const apiBase = 'https://api.example.com';

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('continues to next role when validate_admin fetch fails (CORS/network)', async () => {
        const fetchMock = jest
            .spyOn(global, 'fetch')
            .mockRejectedValueOnce(new TypeError('Failed to fetch'))
            .mockResolvedValueOnce(
                new Response(JSON.stringify(true), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                })
            );

        await expect(
            validateUserRoleForTrack(token, null, apiBase)
        ).resolves.toBe('cliente');

        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/usuarios/validate_admin');
        expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/usuarios/validate_cliente');
    });

    it('returns null when every role probe fails', async () => {
        jest.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(
            validateUserRoleForTrack(token, null, apiBase)
        ).resolves.toBeNull();
    });
});
