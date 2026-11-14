import { fireEvent, render, screen, within } from '@testing-library/react';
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
    // Solo el slot `extra`: los filtros propios de esta vista.
    default: ({ extra }: { extra: React.ReactNode }) => <>{extra}</>,
}));
jest.mock('../AdminComplianceRefresh', () => ({
    AdminRefreshAllButton: () => <button type="button">Recalcular todas</button>,
    AdminComplianceRefreshProgress: () => null,
    AdminComplianceJobSummary: () => null,
    AdminSucursalRefreshButton: ({ negId, sucId }: { negId: number; sucId: number }) => (
        <button type="button">{`Recalcular ${negId}/${sucId}`}</button>
    ),
}));

const setSectionParam = jest.fn();

function mockFilters(params = '', filters: { neg_id?: number; suc_id?: number } = {}) {
    jest.mocked(useAdminAnalyticsFilters).mockReturnValue({
        filters,
        searchParams: new URLSearchParams(params),
        setSectionParam,
        planes: [{ pla_id: 2, pla_codigo: 'loopin_plan_inicial', pla_nombre: 'Inicial' }],
        estadosSuscripcion: ['active', 'cancelled'],
        estadosBilling: ['ok', 'suspended'],
    } as unknown as ReturnType<typeof useAdminAnalyticsFilters>);
}

beforeEach(() => {
    mockFilters();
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

    it('asks the backend with every filter from the URL', () => {
        mockFilters(
            'pla_codigo=loopin_plan_inicial&sus_status=active&billing_status=ok&sort=estado&offset=50',
            { neg_id: 4, suc_id: 1 }
        );
        render(<AdminBillingSucursalesView />);
        expect(useAdminBillingSucursales).toHaveBeenCalledWith({
            neg_id: 4,
            suc_id: 1,
            pla_codigo: 'loopin_plan_inicial',
            sus_status: 'active',
            billing_status: 'ok',
            sort: 'estado',
            offset: 50,
            limit: 25,
        });
    });

    it('defaults to the name order and the first page', () => {
        render(<AdminBillingSucursalesView />);
        expect(useAdminBillingSucursales).toHaveBeenCalledWith({
            neg_id: undefined,
            suc_id: undefined,
            pla_codigo: undefined,
            sus_status: undefined,
            billing_status: undefined,
            sort: 'nombre_asc',
            offset: 0,
            limit: 25,
        });
    });

    it('writes each filter to its own URL param and clears it with "Todos"', () => {
        render(<AdminBillingSucursalesView />);
        fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'loopin_plan_inicial' } });
        fireEvent.change(screen.getByLabelText('Suscripción'), { target: { value: 'cancelled' } });
        fireEvent.change(screen.getByLabelText('Billing'), { target: { value: 'suspended' } });
        fireEvent.change(screen.getByLabelText('Orden'), { target: { value: 'estado' } });
        expect(setSectionParam.mock.calls).toEqual([
            ['pla_codigo', 'loopin_plan_inicial'],
            ['sus_status', 'cancelled'],
            ['billing_status', 'suspended'],
            ['sort', 'estado'],
        ]);

        setSectionParam.mockClear();
        fireEvent.change(screen.getByLabelText('Plan'), { target: { value: '' } });
        expect(setSectionParam).toHaveBeenCalledWith('pla_codigo', null);
    });

    it('does not offer "Todos" for the order', () => {
        render(<AdminBillingSucursalesView />);
        expect(within(screen.getByLabelText('Orden')).queryByRole('option', { name: 'Todos' })).toBeNull();
        expect(within(screen.getByLabelText('Plan')).getByRole('option', { name: 'Todos' })).toBeInTheDocument();
    });

    it.each([
        ['', 'Siguiente', 25],
        ['offset=75', 'Anterior', 50],
        // Anterior nunca deja el offset por debajo de cero.
        ['offset=10', 'Anterior', 0],
    ])('with "%s" the %s button moves to offset %i', (params, buttonName, expected) => {
        mockFilters(params);
        render(<AdminBillingSucursalesView />);
        fireEvent.click(screen.getByRole('button', { name: buttonName }));
        expect(setSectionParam.mock.calls).toEqual([['offset', expected]]);
    });

    it('disables Anterior on the first page', () => {
        render(<AdminBillingSucursalesView />);
        expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    });

    it('does not warn about duplicate keys when two negocios share suc_id 1', () => {
        const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.mocked(useAdminBillingSucursales).mockReturnValue({
            isLoading: false,
            isError: false,
            data: {
                mensaje: 'ok',
                meta: { generated_at: '2026-11-10T12:00:00-03:00', timezone: 'America/Argentina/Buenos_Aires' },
                data: {
                    resumen: {},
                    mrr: [],
                    items: [
                        { neg_id: 4, suc_id: 1, neg_nom: 'Burgueses', suc_nom: 'Centro' },
                        { neg_id: 7, suc_id: 1, neg_nom: 'Kiosco', suc_nom: 'Norte' },
                    ],
                },
            },
        } as unknown as ReturnType<typeof useAdminBillingSucursales>);

        try {
            render(<AdminBillingSucursalesView />);

            expect(screen.getByRole('button', { name: 'Recalcular 7/1' })).toBeInTheDocument();
            const keyWarnings = errors.mock.calls.filter((call) => String(call[0]).includes('same key'));
            expect(keyWarnings).toEqual([]);
        } finally {
            errors.mockRestore();
        }
    });
});
