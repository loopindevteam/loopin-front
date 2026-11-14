'use client';

import { useState } from 'react';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import AdminAnalyticsError from '@/components/features/admin/analytics/AdminAnalyticsError';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminCurrencyGroup from '@/components/features/admin/analytics/AdminCurrencyGroup';
import AdminKpiGrid from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminRankingTable from '@/components/features/admin/analytics/AdminRankingTable';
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

export default function AdminBillingSucursalesView() {
    const filtersApi = useAdminAnalyticsFilters();
    const pla_codigo = filtersApi.searchParams.get('pla_codigo') || undefined;
    const sus_status = (filtersApi.searchParams.get('sus_status') ||
        undefined) as SuscripcionStatus | undefined;
    const billing_status = (filtersApi.searchParams.get('billing_status') ||
        undefined) as BillingStatus | undefined;
    const sort =
        (filtersApi.searchParams.get('sort') as BillingSucursalSort | null) ??
        'nombre_asc';
    const offset = Number(filtersApi.searchParams.get('offset') ?? '0') || 0;

    const query = useAdminBillingSucursales({
        neg_id: filtersApi.filters.neg_id,
        suc_id: filtersApi.filters.suc_id,
        pla_codigo,
        sus_status,
        billing_status,
        sort,
        limit: 25,
        offset,
    });

    const items = query.data?.data.items ?? [];
    const refreshJob = useAdminComplianceRefreshJob();
    const [dismissedJobId, setDismissedJobId] = useState<string | null>(null);
    const finishedJob =
        refreshJob.watchedJob &&
        !refreshJob.isRunning &&
        refreshJob.watchedJob.job_id !== dismissedJobId
            ? refreshJob.watchedJob
            : null;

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
                    <AdminComplianceJobSummary
                        job={finishedJob}
                        onDismiss={() => setDismissedJobId(finishedJob.job_id)}
                    />
                ) : null}
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    showDates={false}
                    extra={
                        <>
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Plan
                                <select
                                    value={pla_codigo ?? ''}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'pla_codigo',
                                            e.target.value || null
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="">Todos</option>
                                    {filtersApi.planes.map((p) => (
                                        <option key={p.pla_id} value={p.pla_codigo}>
                                            {p.pla_nombre}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Suscripción
                                <select
                                    value={sus_status ?? ''}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'sus_status',
                                            e.target.value || null
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="">Todos</option>
                                    {filtersApi.estadosSuscripcion.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex min-w-30 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Billing
                                <select
                                    value={billing_status ?? ''}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'billing_status',
                                            e.target.value || null
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="">Todos</option>
                                    {filtersApi.estadosBilling.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Orden
                                <select
                                    value={sort}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'sort',
                                            e.target.value
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="nombre_asc">Nombre</option>
                                    <option value="vencimiento">Vencimiento</option>
                                    <option value="estado">Estado</option>
                                </select>
                            </label>
                        </>
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <AdminAnalyticsError
                        error={query.error}
                        onRetry={() => void query.refetch()}
                    />
                ) : null}

                {query.data ? (
                    <>
                        <AdminKpiGrid
                            items={[
                                {
                                    id: 'activas',
                                    label: 'Sucursales activas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_activas'
                                        )
                                    ),
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'pago',
                                    label: 'Con acceso pago',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_con_acceso_pago'
                                        )
                                    ),
                                },
                                {
                                    id: 'gratis',
                                    label: 'Plan gratis',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_en_plan_gratis'
                                        )
                                    ),
                                },
                                {
                                    id: 'gracia',
                                    label: 'En gracia',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_pago_en_gracia'
                                        )
                                    ),
                                },
                                {
                                    id: 'canceladas',
                                    label: 'Canceladas con días pagados',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_pago_canceladas_con_acceso'
                                        )
                                    ),
                                },
                                {
                                    id: 'pausadas',
                                    label: 'Pausadas con días pagados',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'sucursales_pago_pausadas_con_acceso'
                                        )
                                    ),
                                },
                            ]}
                        />

                        <AdminCurrencyGroup
                            title="MRR por moneda"
                            items={query.data.data.mrr}
                            amountKey="mrr_total_con_gracia"
                            labelKey="currency_id"
                        />

                        <AdminRankingTable
                            title="Sucursales"
                            rows={items}
                            rowKey={(row, i) =>
                                `${metricString(row, 'suc_id')}-${i}`
                            }
                            columns={[
                                {
                                    id: 'negocio',
                                    header: 'Negocio',
                                    cell: (row) => metricString(row, 'neg_nom'),
                                },
                                {
                                    id: 'sucursal',
                                    header: 'Sucursal',
                                    cell: (row) => metricString(row, 'suc_nom'),
                                },
                                {
                                    id: 'plan',
                                    header: 'Plan efectivo',
                                    cell: (row) =>
                                        metricString(row, 'effective_pla_nombre'),
                                },
                                {
                                    id: 'billing',
                                    header: 'Billing',
                                    cell: (row) =>
                                        metricString(row, 'suc_billing_status'),
                                },
                                {
                                    id: 'access',
                                    header: 'Acceso pago',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            row.has_paid_access as boolean | null
                                        ),
                                },
                                {
                                    id: 'sus',
                                    header: 'Última suscripción',
                                    cell: (row) =>
                                        metricString(row, 'latest_sus_status'),
                                },
                                {
                                    id: 'next',
                                    header: 'Próximo cobro',
                                    cell: (row) =>
                                        formatAdminDateTime(
                                            metricString(row, 'next_payment_date') ===
                                                '—'
                                                ? null
                                                : metricString(
                                                      row,
                                                      'next_payment_date'
                                                  )
                                        ),
                                },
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
                            ]}
                            footer={
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={offset <= 0}
                                        onClick={() =>
                                            filtersApi.setSectionParam(
                                                'offset',
                                                Math.max(0, offset - 25)
                                            )
                                        }
                                        className="rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)] disabled:opacity-40"
                                    >
                                        Anterior
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            filtersApi.setSectionParam(
                                                'offset',
                                                offset + 25
                                            )
                                        }
                                        className="rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)]"
                                    >
                                        Siguiente
                                    </button>
                                </div>
                            }
                        />
                    </>
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
