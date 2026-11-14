import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    useAdminComplianceRefreshJob,
    useAdminRefreshSucursalCompliance,
} from '../useAdminBilling';
import {
    adminRefreshSucursalComplianceAction,
    adminRevalidateBillingVisibilityAction,
    adminStartComplianceRefreshAction,
} from '@/actions/business-features/compliance';
import type { AdminComplianceJob } from '@/types/domain/adminAnalytics';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';

const getStatus = jest.fn();
jest.mock('@/api/endpoints/adminBilling', () => ({
    AdminBillingApi: jest.fn().mockImplementation(() => ({
        getComplianceRefreshStatus: (...args: unknown[]) => getStatus(...args),
    })),
}));
jest.mock('@/actions/business-features/compliance', () => ({
    adminRefreshSucursalComplianceAction: jest.fn(),
    adminRevalidateBillingVisibilityAction: jest.fn(),
    adminStartComplianceRefreshAction: jest.fn(),
}));

const JOB: AdminComplianceJob = {
    job_id: 'job-1',
    estado: 'en_curso',
    total: 2,
    procesadas: 0,
    sin_cambios: 0,
    levantadas: [],
    suspendidas: [],
    errores: [],
    iniciado_at: '2020-01-01T10:00:00-03:00',
    actualizado_at: '2020-01-01T10:00:00-03:00',
    terminado_at: null,
};

const FAILED = {
    ok: false as const,
    error: { code: 'UNKNOWN' as const, message: 'API timeout' },
};

function setup() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return { invalidate, wrapper, queryClient };
}

describe('admin compliance refresh hooks', () => {
    it('invalidates the admin views even when the single refresh fails', async () => {
        jest.mocked(adminRefreshSucursalComplianceAction).mockResolvedValue(FAILED);
        const { invalidate, wrapper } = setup();
        const { result } = renderHook(() => useAdminRefreshSucursalCompliance(), { wrapper });

        await act(async () => {
            await expect(
                result.current.mutateAsync({ negId: 4, sucId: 1 })
            ).rejects.toThrow('API timeout');
        });

        expect(adminRefreshSucursalComplianceAction).toHaveBeenCalledWith(4, 1);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: adminQueryKeys.root });
    });

    it('refreshes listings once when a watched background refresh finishes', async () => {
        const running = { mensaje: 'ok', data: { ...JOB, estado: 'en_curso' as const, procesadas: 1 } };
        const done = { mensaje: 'ok', data: { ...JOB, estado: 'terminado' as const, procesadas: 2 } };
        getStatus.mockResolvedValueOnce(running).mockResolvedValue(done);
        jest.mocked(adminRevalidateBillingVisibilityAction).mockResolvedValue({ ok: true, data: null });
        const { invalidate, wrapper, queryClient } = setup();
        const { result } = renderHook(() => useAdminComplianceRefreshJob(), { wrapper });

        await waitFor(() => expect(result.current.isRunning).toBe(true));
        expect(result.current.job?.procesadas).toBe(1);

        await act(async () => {
            await queryClient.refetchQueries({ queryKey: adminQueryKeys.billing.complianceRefresh() });
        });

        await waitFor(() => expect(result.current.watchedJob?.estado).toBe('terminado'));
        expect(invalidate).toHaveBeenCalledWith({ queryKey: adminQueryKeys.billing.sucursales() });
        expect(adminRevalidateBillingVisibilityAction).toHaveBeenCalledTimes(1);
    });

    it('does not show nor act on an old job that finished before the page opened', async () => {
        getStatus.mockResolvedValue({
            mensaje: 'ok',
            data: { ...JOB, estado: 'terminado' as const, terminado_at: '2020-01-01T10:05:00-03:00' },
        });
        const { wrapper } = setup();
        const { result } = renderHook(() => useAdminComplianceRefreshJob(), { wrapper });

        await waitFor(() => expect(result.current.job?.estado).toBe('terminado'));
        expect(result.current.watchedJob).toBeNull();
        expect(adminRevalidateBillingVisibilityAction).not.toHaveBeenCalled();
    });

    it('revalidates public listings once for a recent job that finished unwatched', async () => {
        getStatus.mockResolvedValue({
            mensaje: 'ok',
            data: { ...JOB, estado: 'terminado' as const, terminado_at: new Date().toISOString() },
        });
        jest.mocked(adminRevalidateBillingVisibilityAction).mockResolvedValue({ ok: true, data: null });
        const { wrapper, queryClient } = setup();
        const { result } = renderHook(() => useAdminComplianceRefreshJob(), { wrapper });

        await waitFor(() => expect(adminRevalidateBillingVisibilityAction).toHaveBeenCalledTimes(1));
        // No se muestra el resumen de un job que esta pantalla no vio correr.
        expect(result.current.watchedJob).toBeNull();

        await act(async () => {
            await queryClient.refetchQueries({ queryKey: adminQueryKeys.billing.complianceRefresh() });
        });
        expect(adminRevalidateBillingVisibilityAction).toHaveBeenCalledTimes(1);
    });

    it('starts the background refresh and shows its initial state right away', async () => {
        getStatus.mockResolvedValue({ mensaje: 'ok', data: null });
        jest.mocked(adminStartComplianceRefreshAction).mockResolvedValue({
            ok: true,
            data: { mensaje: 'ok', data: { ...JOB, estado: 'en_curso', procesadas: 0 } },
        });
        const { wrapper } = setup();
        const { result } = renderHook(() => useAdminComplianceRefreshJob(), { wrapper });
        await waitFor(() => expect(getStatus).toHaveBeenCalled());

        await act(async () => {
            await result.current.start.mutateAsync();
        });

        await waitFor(() => expect(result.current.isRunning).toBe(true));
        expect(result.current.watchedJob?.job_id).toBe('job-1');
    });
});
