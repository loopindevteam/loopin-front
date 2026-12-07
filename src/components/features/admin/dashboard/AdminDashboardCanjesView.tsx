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
import { useAdminDashboardCanjes } from '@/hooks/admin/useAdminDashboard';
import {
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';
import type { Granularidad } from '@/types/domain/adminAnalytics';

export default function AdminDashboardCanjesView() {
    const filtersApi = useAdminAnalyticsFilters();
    const granularidad =
        (filtersApi.searchParams.get('granularidad') as Granularidad | null) ??
        'day';

    const query = useAdminDashboardCanjes({
        ...filtersApi.scopeQuery,
        granularidad,
    }, { enabled: !filtersApi.dateError });

    const seriesPoints = useMemo(() => {
        const serie = query.data?.data.serie ?? [];
        const byPeriod = new Map<string, number>();
        for (const row of serie) {
            const periodo = metricString(row, 'periodo');
            byPeriod.set(
                periodo,
                (byPeriod.get(periodo) ?? 0) + metricNumber(row, 'canjes')
            );
        }
        return [...byPeriod.entries()].map(([periodo, value]) => ({
            periodo,
            value,
        }));
    }, [query.data]);

    const campanias = query.data?.data.codigos_campanias ?? [];

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Canjes"
                    description="Canjes por tipo, economía de puntos y códigos/campañas."
                    meta={query.data?.meta}
                />
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    extra={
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
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar los canjes"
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
                                    id: 'totales',
                                    label: 'Canjes totales',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'canjes_totales'
                                        )
                                    ),
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'unicos',
                                    label: 'Clientes únicos',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.resumen,
                                            'clientes_unicos_que_canjearon'
                                        )
                                    ),
                                },
                                {
                                    id: 'emitidos',
                                    label: 'Puntos emitidos',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.economia_puntos,
                                            'puntos_emitidos'
                                        )
                                    ),
                                },
                                {
                                    id: 'gastados',
                                    label: 'Puntos gastados',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.economia_puntos,
                                            'puntos_gastados'
                                        )
                                    ),
                                },
                            ]}
                        />

                        <AdminSeriesBars title="Canjes por período" points={seriesPoints} />

                        <AdminRankingTable
                            title="Códigos y campañas"
                            rows={campanias}
                            rowKey={(row, i) =>
                                `${metricString(row, 'tipo_codigo')}-${i}`
                            }
                            columns={[
                                {
                                    id: 'tipo',
                                    header: 'Tipo',
                                    cell: (row) => metricString(row, 'tipo_codigo'),
                                },
                                {
                                    id: 'emitidos',
                                    header: 'Emitidos',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(
                                                row,
                                                'codigos_o_campanias_emitidos'
                                            )
                                        ),
                                },
                                {
                                    id: 'canjes',
                                    header: 'Canjes',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(row, 'canjes_realizados')
                                        ),
                                },
                                {
                                    id: 'disponible',
                                    header: 'Capacidad disponible',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(
                                                row,
                                                'capacidad_activa_disponible'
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
