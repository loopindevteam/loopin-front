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
import { useAdminDashboardCrecimiento } from '@/hooks/admin/useAdminDashboard';
import {
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';
import type { Granularidad } from '@/types/domain/adminAnalytics';

export default function AdminDashboardCrecimientoView() {
    const filtersApi = useAdminAnalyticsFilters();
    const granularidad =
        (filtersApi.searchParams.get('granularidad') as Granularidad | null) ??
        'day';
    const tipRaw = filtersApi.searchParams.get('tip_id');
    const tip_id = tipRaw ? Number(tipRaw) : undefined;

    const query = useAdminDashboardCrecimiento({
        ...filtersApi.scopeQuery,
        granularidad,
        ...(tip_id && tip_id >= 1 && tip_id <= 4 ? { tip_id } : {}),
    }, { enabled: !filtersApi.dateError });

    const negociosSeries = useMemo(() => {
        return (query.data?.data.negocios_nuevos ?? []).map((row) => ({
            periodo: metricString(row, 'periodo'),
            value: metricNumber(row, 'negocios_nuevos'),
        }));
    }, [query.data]);

    const sucursalesSeries = useMemo(() => {
        return (query.data?.data.sucursales_nuevas ?? []).map((row) => ({
            periodo: metricString(row, 'periodo'),
            value: metricNumber(row, 'sucursales_nuevas'),
        }));
    }, [query.data]);

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Crecimiento"
                    description="Altas de usuarios, negocios y sucursales. Último acceso es una foto actual."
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
                            <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                                Rol
                                <select
                                    value={tip_id ?? ''}
                                    onChange={(e) =>
                                        filtersApi.setSectionParam(
                                            'tip_id',
                                            e.target.value || null
                                        )
                                    }
                                    className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                                >
                                    <option value="">Todos</option>
                                    {filtersApi.roles.map((role) => (
                                        <option key={role.tip_id} value={role.tip_id}>
                                            {role.tip_nom}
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
                        title="No pudimos cargar el crecimiento"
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
                                    id: 'activas',
                                    label: 'Sucursales activas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.estado_sucursales,
                                            'sucursales_activas'
                                        )
                                    ),
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'publicadas',
                                    label: 'Publicadas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.estado_sucursales,
                                            'sucursales_publicadas'
                                        )
                                    ),
                                },
                                {
                                    id: 'revision',
                                    label: 'En revisión',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.estado_sucursales,
                                            'sucursales_en_revision'
                                        )
                                    ),
                                },
                                {
                                    id: 'suspendidas',
                                    label: 'Suspendidas billing',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.estado_sucursales,
                                            'sucursales_suspendidas_por_billing'
                                        )
                                    ),
                                },
                            ]}
                        />

                        <div className="grid gap-4 lg:grid-cols-2">
                            <AdminSeriesBars
                                title="Negocios nuevos"
                                points={negociosSeries}
                            />
                            <AdminSeriesBars
                                title="Sucursales nuevas"
                                points={sucursalesSeries}
                            />
                        </div>

                        <AdminRankingTable
                            title="Último acceso por rol"
                            rows={query.data.data.ultimo_acceso}
                            rowKey={(row, i) =>
                                `${metricString(row, 'tip_id')}-${i}`
                            }
                            columns={[
                                {
                                    id: 'rol',
                                    header: 'Rol',
                                    cell: (row) => metricString(row, 'rol'),
                                },
                                {
                                    id: 'activos',
                                    header: 'Activos',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(
                                                row,
                                                'usuarios_activos_localmente'
                                            )
                                        ),
                                },
                                {
                                    id: 'd7',
                                    header: 'Últimos 7 días',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(
                                                row,
                                                'ultimo_acceso_ultimos_7_dias'
                                            )
                                        ),
                                },
                                {
                                    id: 'd30',
                                    header: 'Últimos 30 días',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(
                                                row,
                                                'ultimo_acceso_ultimos_30_dias'
                                            )
                                        ),
                                },
                                {
                                    id: 'nunca',
                                    header: 'Nunca ingresaron',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(row, 'nunca_ingresaron')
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
