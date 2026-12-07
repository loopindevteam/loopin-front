'use client';

import { useState } from 'react';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminCurrencyGroup from '@/components/features/admin/analytics/AdminCurrencyGroup';
import AdminKpiGrid, { type AdminKpiItem } from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminRankingTable, { type AdminTableColumn } from '@/components/features/admin/analytics/AdminRankingTable';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import {
    AdminComplianceJobSummary,
    AdminComplianceRefreshProgress,
    AdminRefreshAllButton,
    AdminSucursalRefreshButton,
} from '@/components/features/admin/billing/AdminComplianceRefresh';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import {
    useAdminBillingSucursales,
    useAdminComplianceRefreshJob,
} from '@/hooks/admin/useAdminBilling';
import { ADMIN_COMPLIANCE_REFRESH_COPY } from '@/lib/business/adminBilling/complianceRefresh';
import {
    formatAdminDateTime,
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';
import type {
    BillingStatus,
    BillingSucursalSort,
    SuscripcionStatus,
} from '@/types/domain/adminAnalytics';

type FiltersApi = ReturnType<typeof useAdminAnalyticsFilters>;
type MetricBag = Parameters<typeof metricNumber>[0];
type SucursalRow = Record<string, string | number | boolean | null>;

const PAGE_SIZE = 25;

const SORT_OPTIONS = [
    { value: 'nombre_asc', label: 'Nombre' },
    { value: 'vencimiento', label: 'Vencimiento' },
    { value: 'estado', label: 'Estado' },
];

const KPIS: { id: string; label: string; key: string; emphasis?: AdminKpiItem['emphasis'] }[] = [
    { id: 'activas', label: 'Sucursales activas', key: 'sucursales_activas', emphasis: 'primary' },
    { id: 'pago', label: 'Con acceso pago', key: 'sucursales_con_acceso_pago' },
    { id: 'gratis', label: 'Plan gratis', key: 'sucursales_en_plan_gratis' },
    { id: 'gracia', label: 'En gracia', key: 'sucursales_pago_en_gracia' },
    { id: 'canceladas', label: 'Canceladas con días pagados', key: 'sucursales_pago_canceladas_con_acceso' },
    { id: 'pausadas', label: 'Pausadas con días pagados', key: 'sucursales_pago_pausadas_con_acceso' },
];

function billingSucursalesKpis(resumen: MetricBag): AdminKpiItem[] {
    return KPIS.map(({ id, label, key, emphasis }) => ({
        id,
        label,
        value: formatAdminMetric(metricNumber(resumen, key)),
        ...(emphasis ? { emphasis } : {}),
    }));
}

function nextPaymentCell(row: SucursalRow): string {
    const value = metricString(row, 'next_payment_date');
    return formatAdminDateTime(value === '—' ? null : value);
}

const COLUMNS: AdminTableColumn<SucursalRow>[] = [
    { id: 'negocio', header: 'Negocio', cell: (row) => metricString(row, 'neg_nom') },
    { id: 'sucursal', header: 'Sucursal', cell: (row) => metricString(row, 'suc_nom') },
    { id: 'plan', header: 'Plan efectivo', cell: (row) => metricString(row, 'effective_pla_nombre') },
    { id: 'billing', header: 'Billing', cell: (row) => metricString(row, 'suc_billing_status') },
    {
        id: 'access',
        header: 'Acceso pago',
        cell: (row) => formatAdminMetric(row.has_paid_access as boolean | null),
    },
    { id: 'sus', header: 'Última suscripción', cell: (row) => metricString(row, 'latest_sus_status') },
    { id: 'next', header: 'Próximo cobro', cell: nextPaymentCell },
    {
        id: 'accion',
        header: ADMIN_COMPLIANCE_REFRESH_COPY.column,
        cell: (row) => (
            <AdminSucursalRefreshButton
                negId={metricNumber(row, 'neg_id')}
                sucId={metricNumber(row, 'suc_id')}
            />
        ),
    },
];

function billingSucursalesParams(params: URLSearchParams) {
    return {
        pla_codigo: params.get('pla_codigo') || undefined,
        sus_status: (params.get('sus_status') || undefined) as SuscripcionStatus | undefined,
        billing_status: (params.get('billing_status') || undefined) as BillingStatus | undefined,
        sort: (params.get('sort') as BillingSucursalSort | null) ?? 'nombre_asc',
        offset: Number(params.get('offset') ?? '0') || 0,
    };
}

function FilterSelect({
    label,
    value,
    onChange,
    options,
    widthClassName = 'min-w-35',
    includeAll = true,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    widthClassName?: string;
    includeAll?: boolean;
}) {
    return (
        <label className={`flex ${widthClassName} flex-col gap-1 text-xs font-semibold text-[var(--violet)]`}>
            {label}
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
            >
                {includeAll ? <option value="">Todos</option> : null}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function BillingSucursalesFilters({
    filtersApi,
    params,
}: {
    filtersApi: FiltersApi;
    params: ReturnType<typeof billingSucursalesParams>;
}) {
    const setOrClear = (key: string) => (value: string) => filtersApi.setSectionParam(key, value || null);
    const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }));
    return (
        <>
            <FilterSelect
                label="Plan"
                value={params.pla_codigo ?? ''}
                onChange={setOrClear('pla_codigo')}
                options={filtersApi.planes.map((p) => ({ value: p.pla_codigo, label: p.pla_nombre }))}
            />
            <FilterSelect
                label="Suscripción"
                value={params.sus_status ?? ''}
                onChange={setOrClear('sus_status')}
                options={asOptions(filtersApi.estadosSuscripcion)}
            />
            <FilterSelect
                label="Billing"
                value={params.billing_status ?? ''}
                onChange={setOrClear('billing_status')}
                options={asOptions(filtersApi.estadosBilling)}
                widthClassName="min-w-30"
            />
            <FilterSelect
                label="Orden"
                value={params.sort}
                onChange={(value) => filtersApi.setSectionParam('sort', value)}
                options={SORT_OPTIONS}
                includeAll={false}
            />
        </>
    );
}

function Pagination({ offset, onChange }: { offset: number; onChange: (offset: number) => void }) {
    const buttonClassName =
        'rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)]';
    return (
        <div className="flex gap-2">
            <button
                type="button"
                disabled={offset <= 0}
                onClick={() => onChange(Math.max(0, offset - PAGE_SIZE))}
                className={`${buttonClassName} disabled:opacity-40`}
            >
                Anterior
            </button>
            <button type="button" onClick={() => onChange(offset + PAGE_SIZE)} className={buttonClassName}>
                Siguiente
            </button>
        </div>
    );
}

function useComplianceRefreshStatus() {
    const refreshJob = useAdminComplianceRefreshJob();
    const [dismissedJobId, setDismissedJobId] = useState<string | null>(null);
    const finishedJob =
        refreshJob.watchedJob && !refreshJob.isRunning && refreshJob.watchedJob.job_id !== dismissedJobId
            ? refreshJob.watchedJob
            : null;
    return { refreshJob, finishedJob, dismiss: setDismissedJobId };
}

export default function AdminBillingSucursalesView() {
    const filtersApi = useAdminAnalyticsFilters();
    const params = billingSucursalesParams(filtersApi.searchParams);
    const query = useAdminBillingSucursales({
        neg_id: filtersApi.filters.neg_id,
        suc_id: filtersApi.filters.suc_id,
        ...params,
        limit: PAGE_SIZE,
    });
    const { refreshJob, finishedJob, dismiss } = useComplianceRefreshStatus();

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Billing · Sucursales"
                    description="Plan efectivo, acceso pago y estado de billing por sucursal."
                    meta={query.data?.meta}
                    actions={
                        <AdminRefreshAllButton
                            isRunning={refreshJob.isRunning}
                            onStart={() => refreshJob.start.mutateAsync()}
                        />
                    }
                />
                {refreshJob.isRunning && refreshJob.job ? (
                    <AdminComplianceRefreshProgress job={refreshJob.job} />
                ) : null}
                {finishedJob ? (
                    <AdminComplianceJobSummary job={finishedJob} onDismiss={() => dismiss(finishedJob.job_id)} />
                ) : null}
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    showDates={false}
                    extra={<BillingSucursalesFilters filtersApi={filtersApi} params={params} />}
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar las sucursales"
                        error={query.error}
                        onRetry={() => void query.refetch()}
                        isRetrying={query.isFetching}
                    />
                ) : null}

                {query.data ? (
                    <>
                        <AdminKpiGrid items={billingSucursalesKpis(query.data.data.resumen)} />
                        <AdminCurrencyGroup
                            title="MRR por moneda"
                            items={query.data.data.mrr}
                            amountKey="mrr_total_con_gracia"
                            labelKey="currency_id"
                        />
                        <AdminRankingTable
                            title="Sucursales"
                            rows={query.data.data.items}
                            rowKey={(row) => `${metricString(row, 'neg_id')}-${metricString(row, 'suc_id')}`}
                            columns={COLUMNS}
                            footer={
                                <Pagination
                                    offset={params.offset}
                                    onChange={(next) => filtersApi.setSectionParam('offset', next)}
                                />
                            }
                        />
                    </>
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
