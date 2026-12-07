'use client';

import Link from 'next/link';
import {
    CreditCard,
    RefreshCcw,
    ShoppingCart,
    TrendingUp,
    Users,
    Wrench,
} from 'lucide-react';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsFilterBar from '@/components/features/admin/analytics/AdminAnalyticsFilterBar';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminAlertList from '@/components/features/admin/analytics/AdminAlertList';
import AdminCurrencyGroup from '@/components/features/admin/analytics/AdminCurrencyGroup';
import AdminKpiGrid from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';
import { useAdminDashboardResumen } from '@/hooks/admin/useAdminDashboard';
import {
    formatAdminMetric,
    metricNumber,
    metricString,
} from '@/lib/business/adminAnalytics';

const SECTION_LINKS = [
    { href: '/admin/dashboard/compras', label: 'Compras', icon: ShoppingCart },
    { href: '/admin/dashboard/canjes', label: 'Canjes', icon: RefreshCcw },
    {
        href: '/admin/dashboard/crecimiento',
        label: 'Crecimiento',
        icon: TrendingUp,
    },
    {
        href: '/admin/dashboard/operaciones',
        label: 'Operaciones',
        icon: Wrench,
    },
    {
        href: '/admin/billing/sucursales',
        label: 'Billing',
        icon: CreditCard,
    },
] as const;

export default function AdminDashboardResumenView() {
    const filtersApi = useAdminAnalyticsFilters();
    const query = useAdminDashboardResumen(filtersApi.scopeQuery, {
        enabled: !filtersApi.dateError,
    });

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title="Dashboard"
                    description="Vista global de uso, fidelización, monetización y operaciones."
                    meta={query.data?.meta}
                />
                <AdminAnalyticsFilterBar filtersApi={filtersApi} />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar el resumen"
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
                                    id: 'compras',
                                    label: 'Compras confirmadas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.uso.compras,
                                            'compras_confirmadas'
                                        )
                                    ),
                                    hint: `Monto: ${formatAdminMetric(
                                        metricString(
                                            query.data.data.uso.compras,
                                            'monto_registrado'
                                        )
                                    )}`,
                                    icon: ShoppingCart,
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'canjes',
                                    label: 'Canjes totales',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.fidelizacion.canjes,
                                            'canjes_totales'
                                        )
                                    ),
                                    icon: RefreshCcw,
                                },
                                {
                                    id: 'sucursales',
                                    label: 'Sucursales activas',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.crecimiento
                                                .estado_sucursales,
                                            'sucursales_activas'
                                        )
                                    ),
                                    icon: Users,
                                },
                                {
                                    id: 'pendientes',
                                    label: 'Publicaciones pendientes',
                                    value: formatAdminMetric(
                                        metricNumber(
                                            query.data.data.operaciones
                                                .publicaciones,
                                            'solicitudes_pendientes'
                                        )
                                    ),
                                    icon: Wrench,
                                },
                            ]}
                        />

                        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                            {SECTION_LINKS.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="flex items-center gap-2 rounded-2xl border border-[var(--violet-0)] bg-white px-3 py-3 text-sm font-semibold text-[var(--violet)] shadow-sm transition hover:shadow-md"
                                    >
                                        <Icon size={16} />
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>

                        <AdminCurrencyGroup
                            title="MRR por moneda"
                            items={query.data.data.monetizacion.mrr}
                            amountKey="mrr_total_con_gracia"
                            labelKey="currency_id"
                        />

                        <AdminAlertList
                            alerts={[
                                {
                                    id: 'gracia_proxima',
                                    result: query.data.data.monetizacion.alertas
                                        .gracia_proxima,
                                },
                                {
                                    id: 'checkout_antiguo',
                                    result: query.data.data.monetizacion.alertas
                                        .checkout_antiguo,
                                },
                                {
                                    id: 'proximos_cobros',
                                    result: query.data.data.monetizacion.alertas
                                        .proximos_cobros,
                                },
                                {
                                    id: 'sucursales_suspendidas',
                                    result: query.data.data.operaciones
                                        .sucursales_suspendidas,
                                },
                            ]}
                        />
                    </>
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
