'use client';

import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminAlertList from '@/components/features/admin/analytics/AdminAlertList';
import AdminKpiGrid from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminRankingTable from '@/components/features/admin/analytics/AdminRankingTable';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminDashboardOperaciones } from '@/hooks/admin/useAdminDashboard';
import {
    formatAdminDateTime,
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';

export default function AdminDashboardOperacionesView() {
    const filtersApi = useAdminAnalyticsFilters();
    const tipRaw = filtersApi.searchParams.get('id_tip_sol');
    const id_tip_sol =
        tipRaw === '1' || tipRaw === '2' ? (Number(tipRaw) as 1 | 2) : undefined;
    const offset = Number(filtersApi.searchParams.get('offset') ?? '0') || 0;

    const query = useAdminDashboardOperaciones({
        ...filtersApi.scopeQuery,
        ...(id_tip_sol ? { id_tip_sol } : {}),
        limit: 25,
        offset,
    }, { enabled: !filtersApi.dateError });

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Operaciones"
                    description="Salud de publicaciones, webhooks, sync de suscripciones y anomalías."
                    meta={query.data?.meta}
                />
                <AdminAnalyticsFilterBar
                    filtersApi={filtersApi}
                    extra={
                        <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                            Tipo solicitud
                            <select
                                value={id_tip_sol ?? ''}
                                onChange={(e) =>
                                    filtersApi.setSectionParam(
                                        'id_tip_sol',
                                        e.target.value || null
                                    )
                                }
                                className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium"
                            >
                                <option value="">Todas</option>
                                <option value="1">Comercio</option>
                                <option value="2">Producto</option>
                            </select>
                        </label>
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar las operaciones"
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
                                    id: 'pendientes',
                                    label: 'Solicitudes pendientes',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.solicitudes.resumen,
                                            'solicitudes_pendientes'
                                        )
                                    ),
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'manual',
                                    label: 'Revisión manual',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.solicitudes.resumen,
                                            'solicitudes_pendientes_revision_manual'
                                        )
                                    ),
                                },
                                {
                                    id: 'webhooks',
                                    label: 'Webhooks backlog',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.webhooks.backlog,
                                            'webhooks_en_backlog'
                                        )
                                    ),
                                },
                                {
                                    id: 'fallidos',
                                    label: 'Webhooks fallidos',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.webhooks.periodo,
                                            'webhooks_fallidos'
                                        )
                                    ),
                                },
                            ]}
                        />

                        <AdminRankingTable
                            title="Distribución de solicitudes"
                            rows={query.data.data.solicitudes.distribucion}
                            rowKey={(row, i) =>
                                `${metricString(row, 'id_tip_sol')}-${i}`
                            }
                            columns={[
                                {
                                    id: 'tipo',
                                    header: 'Tipo',
                                    cell: (row) => metricString(row, 'tip_sol_nom'),
                                },
                                {
                                    id: 'manual',
                                    header: 'Manual',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            row.requiere_revision_manual as
                                                | boolean
                                                | null
                                        ),
                                },
                                {
                                    id: 'count',
                                    header: 'Solicitudes',
                                    cell: (row) =>
                                        formatAdminMetric(
                                            metricNumber(row, 'solicitudes')
                                        ),
                                },
                            ]}
                        />

                        <AdminRankingTable
                            title="Suscripciones sin actualización reciente"
                            rows={query.data.data.suscripciones_sin_actualizacion}
                            rowKey={(row, i) =>
                                `${metricString(row, 'sus_id')}-${i}`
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
                                    id: 'status',
                                    header: 'Estado',
                                    cell: (row) => metricString(row, 'sus_status'),
                                },
                                {
                                    id: 'updated',
                                    header: 'Updated',
                                    cell: (row) =>
                                        formatAdminDateTime(
                                            metricString(row, 'updated_at')
                                        ),
                                },
                            ]}
                        />

                        <AdminAlertList
                            alerts={[
                                {
                                    id: 'sucursales_suspendidas',
                                    result: query.data.data.sucursales_suspendidas,
                                },
                            ]}
                        />

                        <AdminKpiGrid
                            items={[
                                {
                                    id: 'monto',
                                    label: 'Compras monto inválido',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.anomalias,
                                            'compras_monto_nulo_o_no_positivo'
                                        )
                                    ),
                                },
                                {
                                    id: 'puntos',
                                    label: 'Compras puntos inválidos',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.anomalias,
                                            'compras_puntos_invalidos'
                                        )
                                    ),
                                },
                                {
                                    id: 'pagos',
                                    label: 'Pagos sin fecha',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.anomalias,
                                            'pagos_aprobados_sin_fecha'
                                        )
                                    ),
                                },
                                {
                                    id: 'gracia',
                                    label: 'Gracia vencida',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.anomalias,
                                            'suscripciones_gracia_vencida_o_sin_limite'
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
