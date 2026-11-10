import { render, screen, within } from '@testing-library/react';
import AdminBillingSucursalesView from '../AdminBillingSucursalesView';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminBillingSucursales } from '@/hooks/admin/useAdminBilling';

jest.mock('@/hooks/admin/useAdminAnalyticsFilters', () => ({
    useAdminAnalyticsFilters: jest.fn(),
}));
jest.mock('@/hooks/admin/useAdminBilling', () => ({
    useAdminBillingSucursales: jest.fn(),
    useAdminComplianceRefreshJob: () => ({
        job: null,
        isRunning: false,
        watchedJob: null,
        start: { mutateAsync: jest.fn() },
    }),
}));
jest.mock('@/components/features/admin/analytics/AdminAnalyticsFilterBar', () => ({
    __esModule: true,
    default: () => null,
}));
jest.mock('../AdminComplianceRefresh', () => ({
    AdminRefreshAllButton: () => <button type="button">Recalcular todas</button>,
    AdminComplianceRefreshProgress: () => null,
    AdminComplianceJobSummary: () => null,
    AdminSucursalRefreshButton: ({ negId, sucId }: { negId: number; sucId: number }) => (
        <button type="button">{`Recalcular ${negId}/${sucId}`}</button>
    ),
}));

beforeEach(() => {
    jest.mocked(useAdminAnalyticsFilters).mockReturnValue({
        filters: {},
        searchParams: new URLSearchParams(),
        setSectionParam: jest.fn(),
        planes: [],
        estadosSuscripcion: [],
        estadosBilling: [],
    } as unknown as ReturnType<typeof useAdminAnalyticsFilters>);
    jest.mocked(useAdminBillingSucursales).mockReturnValue({
        isLoading: false,
        isError: false,
        data: {
            mensaje: 'ok',
            meta: {
                generated_at: '2026-11-10T12:00:00-03:00',
                timezone: 'America/Argentina/Buenos_Aires',
            },
            data: {
                resumen: {},
                mrr: [],
                items: [
                    { neg_id: 4, suc_id: 1, neg_nom: 'Burgueses', suc_nom: 'Centro', suc_billing_status: 'suspended' },
                    { neg_id: 7, suc_id: 2, neg_nom: 'Kiosco', suc_nom: 'Norte', suc_billing_status: 'ok' },
                ],
            },
        },
    } as unknown as ReturnType<typeof useAdminBillingSucursales>);
});

describe('AdminBillingSucursalesView', () => {
    it('offers recalculating every row with its own ids and the bulk action', () => {
        render(<AdminBillingSucursalesView />);
        expect(screen.getByRole('button', { name: 'Recalcular todas' })).toBeInTheDocument();

        const table = screen.getByRole('table');
        expect(
            within(table).getByRole('button', { name: 'Recalcular 4/1' })
        ).toBeInTheDocument();
        expect(
            within(table).getByRole('button', { name: 'Recalcular 7/2' })
        ).toBeInTheDocument();
    });
});
