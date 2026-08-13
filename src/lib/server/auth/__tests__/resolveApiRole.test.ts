import { resolveApiRole } from '@/lib/server/auth/resolveApiRole';
import { ApiHttpError } from '@/types/api-error';
import { serverFetch } from '@/lib/server/api/serverFetch';

jest.mock('@/lib/server/api/serverFetch', () => ({
    serverFetch: jest.fn(),
}));

const mockedServerFetch = serverFetch as jest.MockedFunction<typeof serverFetch>;

describe('resolveApiRole', () => {
    const token = 'tok';

    beforeEach(() => {
        mockedServerFetch.mockReset();
    });

    it('resolves cliente when validate fails with network but role endpoint succeeds', async () => {
        mockedServerFetch
            .mockRejectedValueOnce(new Error('API timeout'))
            .mockResolvedValueOnce(false) // admin
            .mockResolvedValueOnce(true); // cliente

        await expect(resolveApiRole(token)).resolves.toBe('cliente');
    });

    it('rethrows 401 from validate', async () => {
        mockedServerFetch.mockRejectedValueOnce(
            new ApiHttpError('unauthorized', 401, { detail: 'unauthorized' })
        );

        await expect(resolveApiRole(token)).rejects.toMatchObject({ status: 401 });
    });

    it('returns undefined when validate says user missing', async () => {
        mockedServerFetch.mockResolvedValueOnce(false);
        await expect(resolveApiRole(token)).resolves.toBeUndefined();
        expect(mockedServerFetch).toHaveBeenCalledTimes(1);
    });
});
