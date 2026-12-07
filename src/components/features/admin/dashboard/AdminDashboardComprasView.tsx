'use client';

import { useMemo } from 'react';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminKpiGrid from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminRankingTable from '@/components/features/admin/analytics/AdminRankingTable';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import AdminSeriesBars from '@/components/features/admin/analytics/AdminSeriesBars';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminDashboardCompras } from '@/hooks/admin/useAdminDashboard';
import {
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';
import type { CompraSort, Granularidad } from '@/types/domain/adminAnalytics';

export default function AdminDashboardComprasView() {
    const filtersApi = useAdminAnalyticsFilters();
    const granularidad =
        (filtersApi.searchParams.get('granularidad') as Granularidad | null) ??
        'day';
    const sort =
        (filtersApi.searchParams.get('sort') as CompraSort | null) ??
        'monto_desc';
    const offset = Number(filtersApi.searchParams.get('offset') ?? '0') || 0;

    const query = useAdminDashboardCompras({
        ...filtersApi.scopeQuery,
        granularidad,
        sort,
        limit: 25,
        offset,
    }, { enabled: !filtersApi.dateError });

    const seriesPoints = useMemo(() => {
        const serie = query.data?.data.serie ?? [];
        return serie.map((row) => ({
            periodo: metricString(row, 'periodo'),
            value: metricNumber(row, 'compras_confirmadas'),
        }));
    }, [query.data]);

    const ranking = query.data?.data.ranking ?? [];

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Compras"
                    description="Volumen, ticket, ranking e inactividad de sucursales."
                    meta={query.data?.meta}
                />
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    extra={
                        <>
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Granularidad
                                <select
                                    value={granularidad}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'granularidad',
                                            e.target.value
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="day">Día</option>
                                    <option value="week">Semana</option>
                                    <option value="month">Mes</option>
                                </select>
                            </label>
                            <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Orden ranking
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
                                    <option value="monto_desc">Monto</option>
                                    <option value="compras_desc">Compras</option>
                                    <option value="ticket_desc">Ticket</option>
                                </select>
                            </label>
                        </>
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar las compras"
                        error={query.error}
                        onRetry={() => void query.refetch()}
                        isRetrying={query.isFetching}
                    />
                ) : null}

                {query.data ? (
                    <>
                        <AdminKpiGrid
                            items={[
                                {
                                    id: 'confirmadas',
                                    label: 'Compras confirmadas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'compras_confirmadas'
                                        )
                                    ),
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'monto',
                                    label: 'Monto registrado',
                                    value: formatAdminMetric(
                                        metricString(
                                            query.data.data.resumen,
                                            'monto_registrado'
                                        )
                                    ),
                                },
                                {
                                    id: 'ticket',
                                    label: 'Ticket promedio',
                                    value: formatAdminMetric(
                                        metricString(
                                            query.data.data.resumen,
                                            'ticket_promedio'
                                        )
                                    ),
                                },
                                {
                                    id: 'clientes',
                                    label: 'Compradores únicos',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'clientes_compradores_unicos'
                                        )
                                    ),
                                },
                            ]}
                        />

                        <AdminSeriesBars
                            title="Serie de compras"
                            points={seriesPoints}
                        />

                        <AdminRankingTable
                            title="Ranking de sucursales"
                            rows={ranking}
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
                                    id: 'compras',
                                    header: 'Compras',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(row, 'compras_confirmadas')
                                        ),
                                },
                                {
                                    id: 'monto',
                                    header: 'Monto',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricString(row, 'monto_registrado')
                                        ),
                                },
                                {
                                    id: 'ticket',
                                    header: 'Ticket',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricString(row, 'ticket_promedio')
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

                        <AdminKpiGrid
                            items={[
                                {
                                    id: 'inact30',
                                    label: 'Sin actividad 30d',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.inactividad,
                                            'sucursales_sin_actividad_30_dias'
                                        )
                                    ),
                                    emphasis: 'default',
                                },
                                {
                                    id: 'inact60',
                                    label: 'Sin actividad 60d',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.inactividad,
                                            'sucursales_sin_actividad_60_dias'
                                        )
                                    ),
                                },
                                {
                                    id: 'inact90',
                                    label: 'Sin actividad 90d',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.inactividad,
                                            'sucursales_sin_actividad_90_dias'
                                        )
                                    ),
                                },
                                {
                                    id: 'sinHist',
                                    label: 'Sin compras históricas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.inactividad,
                                            'sucursales_sin_compras_historicas'
                                        )
                                    ),
                                },
                            ]}
                        />
                    </>
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
