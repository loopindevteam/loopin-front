'use client';

import Link from 'next/link';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminRankingTable from '@/components/features/admin/analytics/AdminRankingTable';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminBillingSuscripciones } from '@/hooks/admin/useAdminBilling';
import {
    formatAdminDateTime,
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';
import type { SuscripcionStatus } from '@/types/domain/adminAnalytics';

export default function AdminBillingSuscripcionesView() {
    const filtersApi = useAdminAnalyticsFilters();
    const pla_codigo = filtersApi.searchParams.get('pla_codigo') || undefined;
    const sus_status = (filtersApi.searchParams.get('sus_status') ||
        undefined) as SuscripcionStatus | undefined;
    const cursor_created_at =
        filtersApi.searchParams.get('cursor_created_at') || undefined;
    const cursor_sus_id_raw = filtersApi.searchParams.get('cursor_sus_id');
    const cursor_sus_id = cursor_sus_id_raw
        ? Number(cursor_sus_id_raw)
        : undefined;

    const query = useAdminBillingSuscripciones({
        ...filtersApi.scopeQuery,
        pla_codigo,
        sus_status,
        ...(cursor_created_at && cursor_sus_id
            ? { cursor_created_at, cursor_sus_id }
            : {}),
        limit: 25,
    }, { enabled: !filtersApi.dateError });

    const items = query.data?.data.items ?? [];
    const pagination = query.data?.meta.pagination as
        | {
              items?: {
                  has_more?: boolean;
                  next_cursor?: {
                      cursor_created_at?: string;
                      cursor_sus_id?: number;
                  } | null;
              };
          }
        | null
        | undefined;

    const loadNext = () => {
        const next = pagination?.items?.next_cursor;
        if (!next?.cursor_created_at || next.cursor_sus_id == null) return;
        filtersApi.setSectionParams({
            cursor_created_at: next.cursor_created_at,
            cursor_sus_id: next.cursor_sus_id,
        });
    };

    const clearCursor = () => {
        filtersApi.setSectionParams({
            cursor_created_at: null,
            cursor_sus_id: null,
        });
    };

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Billing · Suscripciones"
                    description="Historial de suscripciones en el rango. Email enmascarado en listado."
                    meta={query.data?.meta}
                />
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    extra={
                        <>
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Plan
                                <select
                                    value={pla_codigo ?? ''}
                                    onChange={(e) => {
                                        filtersApi.setSectionParams({
                                            cursor_created_at: null,
                                            cursor_sus_id: null,
                                            pla_codigo: e.target.value || null,
                                        });
                                    }}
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
                                Estado
                                <select
                                    value={sus_status ?? ''}
                                    onChange={(e) => {
                                        filtersApi.setSectionParams({
                                            cursor_created_at: null,
                                            cursor_sus_id: null,
                                            sus_status: e.target.value || null,
                                        });
                                    }}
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
                        </>
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar las suscripciones"
                        error={query.error}
                        onRetry={() => void query.refetch()}
                        isRetrying={query.isFetching}
                    />
                ) : null}

                {query.data ? (
                    <AdminRankingTable
                        title="Suscripciones"
                        rows={items}
                        rowKey={(row, i) =>
                            `${metricString(row, 'sus_id')}-${i}`
                        }
                        columns={[
                            {
                                id: 'id',
                                header: 'ID',
                                cell: (row) => (
                                    <Link
                                        href={`/admin/billing/suscripciones/${metricNumber(row, 'sus_id')}`}
                                        className="font-semibold text-[var(--violet)] underline-offset-2 hover:underline"
                                    >
                                        {metricString(row, 'sus_id')}
                                    </Link>
                                ),
                            },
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
                                header: 'Plan',
                                cell: (row) => metricString(row, 'pla_nombre'),
                            },
                            {
                                id: 'status',
                                header: 'Estado',
                                cell: (row) => metricString(row, 'sus_status'),
                            },
                            {
                                id: 'amount',
                                header: 'Monto',
                                cell: (row) =>
                                    formatAdminMetric(
                                        metricString(row, 'amount'),
                                        {
                                            style: 'currency',
                                            currency: metricString(
                                                row,
                                                'currency_id'
                                            ),
                                        }
                                    ),
                            },
                            {
                                id: 'email',
                                header: 'Email',
                                cell: (row) =>
                                    metricString(row, 'payer_email_masked'),
                            },
                            {
                                id: 'created',
                                header: 'Creada',
                                cell: (row) =>
                                    formatAdminDateTime(
                                        metricString(row, 'created_at') === '—'
                                            ? null
                                            : metricString(row, 'created_at')
                                    ),
                            },
                        ]}
                        footer={
                            <div className="flex gap-2">
                                {(cursor_created_at || cursor_sus_id) && (
                                    <button
                                        type="button"
                                        onClick={clearCursor}
                                        className="rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)]"
                                    >
                                        Primera página
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={!pagination?.items?.has_more}
                                    onClick={loadNext}
                                    className="rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)] disabled:opacity-40"
                                >
                                    Siguiente
                                </button>
                            </div>
                        }
                    />
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
