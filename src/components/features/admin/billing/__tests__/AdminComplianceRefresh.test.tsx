import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import {
    AdminComplianceJobSummary,
    AdminComplianceRefreshProgress,
    AdminRefreshAllButton,
    AdminSucursalRefreshButton,
} from '../AdminComplianceRefresh';
import { useAdminRefreshSucursalCompliance } from '@/hooks/admin/useAdminBilling';
import type { AdminComplianceJob } from '@/types/domain/adminAnalytics';
import { ADMIN_COMPLIANCE_REFRESH_COPY as COPY } from '@/lib/business/adminBilling/complianceRefresh';
import type { AdminComplianceResponse } from '@/types/domain/compliance';

jest.mock('@/hooks/admin/useAdminBilling', () => ({
    useAdminRefreshSucursalCompliance: jest.fn(),
}));
jest.mock('react-hot-toast', () => {
    const toastFn = Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() });
    return { __esModule: true, default: toastFn };
});

const singleMutateAsync = jest.fn();

const compliance = (
    status: 'ok' | 'suspended',
    previous: 'ok' | 'suspended'
): AdminComplianceResponse => ({
    mensaje: 'ok',
    data: {
        neg_id: 4,
        suc_id: 1,
        has_access: true,
        is_compliant: status === 'ok',
        suc_billing_status: status,
        suc_billing_status_previo: previous,
        plan: {
            pla_id: 3,
            pla_codigo: 'loopin_plan_experto',
            pla_nombre: 'Experto',
            source: 'subscription',
            sus_id: 66,
        },
        limites_uso: [],
        limites_excedidos:
            status === 'ok'
                ? []
                : [
                      {
                          limite_codigo: 'productos_publicados_max',
                          limite_valor: 5,
                          uso_actual: 8,
                          exceso: 3,
                      },
                  ],
    },
});

beforeEach(() => {
    jest.mocked(useAdminRefreshSucursalCompliance).mockReturnValue({
        mutateAsync: singleMutateAsync,
        isPending: false,
    } as unknown as ReturnType<typeof useAdminRefreshSucursalCompliance>);
});

describe('AdminSucursalRefreshButton', () => {
    it('recalculates the row sucursal and announces a lifted suspension', async () => {
        singleMutateAsync.mockResolvedValue(compliance('ok', 'suspended'));
        render(<AdminSucursalRefreshButton negId={4} sucId={1} />);
        fireEvent.click(screen.getByRole('button', { name: COPY.rowAction }));

        await waitFor(() =>
            expect(toast.success).toHaveBeenCalledWith(
                'Suspensión levantada: la sucursal ya no está bloqueada por billing.'
            )
        );
        expect(singleMutateAsync).toHaveBeenCalledWith({ negId: 4, sucId: 1 });
    });

    it('uses a neutral toast when the sucursal ends suspended', async () => {
        singleMutateAsync.mockResolvedValue(compliance('suspended', 'ok'));
        render(<AdminSucursalRefreshButton negId={4} sucId={1} />);
        fireEvent.click(screen.getByRole('button', { name: COPY.rowAction }));

        await waitFor(() =>
            expect(toast).toHaveBeenCalledWith(expect.stringMatching(/^Quedó suspendida/))
        );
        expect(toast.success).not.toHaveBeenCalled();
    });

    it('shows the backend error', async () => {
        singleMutateAsync.mockRejectedValue(new Error('Sucursal no encontrada'));
        render(<AdminSucursalRefreshButton negId={4} sucId={1} />);
        fireEvent.click(screen.getByRole('button', { name: COPY.rowAction }));

        await waitFor(() =>
            expect(toast.error).toHaveBeenCalledWith('Sucursal no encontrada')
        );
    });

    it('shows the pending label while it recalculates', () => {
        jest.mocked(useAdminRefreshSucursalCompliance).mockReturnValue({
            mutateAsync: singleMutateAsync,
            isPending: true,
        } as unknown as ReturnType<typeof useAdminRefreshSucursalCompliance>);
        render(<AdminSucursalRefreshButton negId={4} sucId={1} />);
        expect(screen.getByRole('button', { name: COPY.rowActionPending })).toBeDisabled();
    });
});

const job = (data: Partial<AdminComplianceJob> = {}): AdminComplianceJob => ({
    job_id: 'job-1',
    estado: 'terminado',
    total: 3,
    procesadas: 3,
    sin_cambios: 3,
    levantadas: [],
    suspendidas: [],
    errores: [],
    iniciado_at: '2026-11-10T15:27:45-03:00',
    actualizado_at: '2026-11-10T15:31:00-03:00',
    terminado_at: '2026-11-10T15:31:00-03:00',
    ...data,
});

describe('AdminRefreshAllButton', () => {
    it('asks for confirmation before starting the background refresh', async () => {
        const onStart = jest.fn().mockResolvedValue(undefined);
        render(<AdminRefreshAllButton isRunning={false} onStart={onStart} />);

        fireEvent.click(screen.getByRole('button', { name: COPY.bulkAction }));
        expect(onStart).not.toHaveBeenCalled();
        expect(await screen.findByText(COPY.bulkConfirmMessage)).toBeInTheDocument();

        const confirmButtons = screen.getAllByRole('button', { name: COPY.bulkConfirm });
        fireEvent.click(confirmButtons[confirmButtons.length - 1]);

        await waitFor(() => expect(onStart).toHaveBeenCalledTimes(1));
    });

    it('is disabled while a refresh runs', () => {
        render(<AdminRefreshAllButton isRunning onStart={jest.fn()} />);
        expect(screen.getByRole('button', { name: COPY.bulkRunning })).toBeDisabled();
    });
});

describe('AdminComplianceRefreshProgress', () => {
    it('shows the processed count and a progress bar', () => {
        render(
            <AdminComplianceRefreshProgress
                job={job({ estado: 'en_curso', total: 64, procesadas: 12 })}
            />
        );
        expect(screen.getByText('Recalculando sucursales: 12 de 64')).toBeInTheDocument();
        const bar = screen.getByRole('progressbar');
        expect(bar).toHaveAttribute('aria-valuenow', '12');
        expect(bar).toHaveAttribute('aria-valuemax', '64');
    });
});

describe('AdminComplianceJobSummary', () => {
    it('lists the summary lines and can be dismissed', () => {
        const onDismiss = jest.fn();
        render(<AdminComplianceJobSummary job={job()} onDismiss={onDismiss} />);
        expect(screen.getByText('Se recalcularon 3 sucursales')).toBeInTheDocument();
        expect(screen.getByText('Sin cambios: 3.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });
});
