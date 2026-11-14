import {
    adminRefreshSucursalComplianceAction,
    adminRevalidateBillingVisibilityAction,
    adminStartComplianceRefreshAction,
} from '../compliance';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { CACHE_TAGS } from '@/lib/server/cache/tags';

jest.mock('@/lib/server/api/serverFetch', () => ({ validatedServerFetch: jest.fn() }));
jest.mock('@/lib/server/auth/requireAuth', () => ({
    requireCapability: jest.fn().mockResolvedValue({ token: 'admin-token' }),
}));
jest.mock('@/lib/server/cache/safeUpdateTags', () => ({ safeUpdateTags: jest.fn() }));

const VISIBILITY_TAGS = [
    CACHE_TAGS.businessCompliance,
    CACHE_TAGS.sucursales,
    CACHE_TAGS.productos,
    CACHE_TAGS.promociones,
    CACHE_TAGS.homeFeed,
];

describe('admin compliance refresh actions', () => {
    it('revalidates public listings after a single refresh', async () => {
        jest.mocked(validatedServerFetch).mockResolvedValue({ mensaje: 'ok', data: {} });
        const result = await adminRefreshSucursalComplianceAction(4, 1);

        expect(result.ok).toBe(true);
        expect(validatedServerFetch).toHaveBeenCalledWith(
            '/admin/billing/sucursales/4/1/compliance/refresh',
            expect.anything(),
            expect.objectContaining({ method: 'POST', token: 'admin-token' })
        );
        expect(safeUpdateTags).toHaveBeenCalledWith(...VISIBILITY_TAGS);
    });

    it('starts the background refresh without waiting for it nor revalidating yet', async () => {
        jest.mocked(validatedServerFetch).mockResolvedValue({ mensaje: 'ok', data: null });
        const result = await adminStartComplianceRefreshAction();

        expect(result.ok).toBe(true);
        expect(validatedServerFetch).toHaveBeenCalledWith(
            '/admin/billing/sucursales/compliance/refresh',
            expect.anything(),
            expect.objectContaining({ method: 'POST', token: 'admin-token' })
        );
        expect(safeUpdateTags).not.toHaveBeenCalled();
    });

    it('revalidates public listings when the background refresh finishes', async () => {
        const result = await adminRevalidateBillingVisibilityAction();

        expect(result.ok).toBe(true);
        expect(safeUpdateTags).toHaveBeenCalledWith(...VISIBILITY_TAGS);
    });
});
