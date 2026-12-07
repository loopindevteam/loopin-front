'use client';

import Link from 'next/link';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminRankingTable from '@/components/features/admin/analytics/AdminRankingTable';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminBillingSuscripcionPagos } from '@/hooks/admin/useAdminBilling';
import {
    formatAdminDateTime,
    formatAdminMetric,
    metricString,
} from '@/lib/business/adminAnalytics';
import type { PaymentStatus } from '@/types/domain/adminAnalytics';

type Props = { susId: number };

export default function AdminBillingSuscripcionPagosView({ susId }: Props) {
    const filtersApi = useAdminAnalyticsFilters();
    const payment_status = (filtersApi.searchParams.get('payment_status') ||
        undefined) as PaymentStatus | undefined;
    const cursor_fecha = filtersApi.searchParams.get('cursor_fecha') || undefined;
    const cursor_sup_id_raw = filtersApi.searchParams.get('cursor_sup_id');
    const cursor_sup_id = cursor_sup_id_raw
        ? Number(cursor_sup_id_raw)
        : undefined;

    const query = useAdminBillingSuscripcionPagos(susId, {
        payment_status,
        ...(cursor_fecha && cursor_sup_id
            ? { cursor_fecha, cursor_sup_id }
            : {}),
        limit: 25,
    });

    const items = query.data?.data.items ?? [];
    const pagination = query.data?.meta.pagination as
        | {
              items?: {
                  has_more?: boolean;
                  next_cursor?: {
                      cursor_fecha?: string;
                      cursor_sup_id?: number;
                  } | null;
              };
          }
        | null
        | undefined;

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title={`Pagos · Suscripción #${susId}`}
                    description="Historial de pagos operativos (sin payloads crudos de MercadoPago)."
                    meta={query.data?.meta}
                    actions={
                        <Link
                            href={`/admin/billing/suscripciones/${susId}`}
                            className="rounded-xl border border-[var(--violet-0)] px-3 py-2 text-sm font-semibold text-[var(--violet)]"
                        >
                            Volver al detalle
                        </Link>
                    }
                />

                <div className="flex flex-wrap gap-3 rounded-[1.25rem] border border-[var(--violet-0)] bg-white p-4 shadow-sm">
                    <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                        Estado de pago
                        <select
                            value={payment_status ?? ''}
                            onChange={(e) => {
                                filtersApi.setSectionParams({
                                    cursor_fecha: null,
                                    cursor_sup_id: null,
                                    payment_status: e.target.value || null,
                                });
                            }}
                            className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                        >
                            <option value="">Todos</option>
                            {filtersApi.estadosPago.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar los pagos"
                        error={query.error}
                        onRetry={() => void query.refetch()}
                        isRetrying={query.isFetching}
                    />
                ) : null}

                {query.data ? (
                    <AdminRankingTable
                        title="Pagos"
                        rows={items}
                        rowKey={(row, i) =>
                            `${metricString(row, 'sup_id')}-${i}`
                        }
                        columns={[
                            {
                                id: 'sup',
                                header: 'ID',
                                cell: (row) => metricString(row, 'sup_id'),
                            },
                            {
                                id: 'status',
                                header: 'Estado',
                                cell: (row) =>
                                    metricString(row, 'payment_status'),
                            },
                            {
                                id: 'mp',
                                header: 'MP status',
                                cell: (row) => metricString(row, 'mp_status'),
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
                                id: 'paid',
                                header: 'Pagado',
                                cell: (row) =>
                                    formatAdminDateTime(
                                        metricString(row, 'paid_at') === '—'
                                            ? null
                                            : metricString(row, 'paid_at')
                                    ),
                            },
                            {
                                id: 'ref',
                                header: 'Fecha ref.',
                                cell: (row) =>
                                    formatAdminDateTime(
                                        metricString(
                                            row,
                                            'fecha_pago_referencia'
                                        ) === '—'
                                            ? null
                                            : metricString(
                                                  row,
                                                  'fecha_pago_referencia'
                                              )
                                    ),
                            },
                            {
                                id: 'mp_payment',
                                header: 'MP payment',
                                cell: (row) =>
                                    metricString(row, 'mp_payment_id'),
                            },
                        ]}
                        footer={
                            <div className="flex gap-2">
                                {(cursor_fecha || cursor_sup_id) && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            filtersApi.setSectionParams({
                                                cursor_fecha: null,
                                                cursor_sup_id: null,
                                            })
                                        }
                                        className="rounded-xl border border-[var(--violet-0)] px-3 py-1.5 text-sm font-semibold text-[var(--violet)]"
                                    >
                                        Primera página
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={!pagination?.items?.has_more}
                                    onClick={() => {
                                        const next =
                                            pagination?.items?.next_cursor;
                                        if (
                                            !next?.cursor_fecha ||
                                            next.cursor_sup_id == null
                                        ) {
                                            return;
                                        }
                                        filtersApi.setSectionParams({
                                            cursor_fecha: next.cursor_fecha,
                                            cursor_sup_id: next.cursor_sup_id,
                                        });
                                    }}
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
