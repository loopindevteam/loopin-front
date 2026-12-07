'use client';

import Link from 'next/link';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import QueryErrorState from '@/components/ui/QueryErrorState';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import AdminKpiGrid from '@/components/features/admin/analytics/AdminKpiGrid';
import AdminSectionHeader from '@/components/features/admin/analytics/AdminSectionHeader';
import { useAdminBillingSuscripcionDetalle } from '@/hooks/admin/useAdminBilling';
import {
    formatAdminDateTime,
    formatAdminMetric,
} from '@/lib/business/adminAnalytics';

type Props = { susId: number };

export default function AdminBillingSuscripcionDetalleView({ susId }: Props) {
    const query = useAdminBillingSuscripcionDetalle(susId);
    const data = query.data?.data;

    return (
        <EncargadoPageShell>
            <div className="flex flex-col gap-4">
                <AdminSectionHeader
                    title={`Suscripción #${susId}`}
                    description="Detalle de soporte (incluye email completo)."
                    meta={query.data?.meta}
                    actions={
                        <div className="flex gap-2">
                            <Link
                                href="/admin/billing/suscripciones"
                                className="rounded-xl border border-[var(--violet-0)] px-3 py-2 text-sm font-semibold text-[var(--violet)]"
                            >
                                Volver al listado
                            </Link>
                            <Link
                                href={`/admin/billing/suscripciones/${susId}/pagos`}
                                className="rounded-xl bg-[var(--violet)] px-3 py-2 text-sm font-semibold text-white"
                            >
                                Ver pagos
                            </Link>
                        </div>
                    }
                />

                {query.isLoading ? <AdminAnalyticsLoading /> : null}
                {query.isError ? (
                    <QueryErrorState
                        title="No pudimos cargar la suscripción"
                        error={query.error}
                        onRetry={() => void query.refetch()}
                        isRetrying={query.isFetching}
                    />
                ) : null}

                {data ? (
                    <>
                        <AdminKpiGrid
                            items={[
                                {
                                    id: 'status',
                                    label: 'Estado',
                                    value: data.sus_status,
                                    emphasis: 'primary',
                                },
                                {
                                    id: 'plan',
                                    label: 'Plan',
                                    value: data.pla_nombre,
                                },
                                {
                                    id: 'amount',
                                    label: 'Monto',
                                    value: formatAdminMetric(data.amount, {
                                        style: 'currency',
                                        currency: data.currency_id,
                                    }),
                                },
                                {
                                    id: 'access',
                                    label: 'Tiene acceso',
                                    value: formatAdminMetric(data.has_access),
                                },
                            ]}
                        />

                        <div className="grid gap-3 rounded-[1.25rem] border border-[var(--violet-0)] bg-white p-4 shadow-sm md:grid-cols-2">
                            {(
                                [
                                    ['Negocio', data.neg_nom],
                                    ['Sucursal', data.suc_nom],
                                    ['Email pagador', data.payer_email],
                                    ['Referencia', data.external_reference],
                                    ['MP status', data.mp_status ?? '—'],
                                    [
                                        'Preapproval',
                                        data.mp_preapproval_id ?? '—',
                                    ],
                                    [
                                        'Próximo cobro',
                                        formatAdminDateTime(data.next_payment_date),
                                    ],
                                    [
                                        'Último cobro',
                                        formatAdminDateTime(data.last_payment_date),
                                    ],
                                    [
                                        'Período',
                                        `${formatAdminDateTime(data.current_period_start)} – ${formatAdminDateTime(data.current_period_end)}`,
                                    ],
                                    [
                                        'Gracia hasta',
                                        formatAdminDateTime(data.grace_until),
                                    ],
                                    [
                                        'Cancelada',
                                        formatAdminDateTime(data.cancelled_at),
                                    ],
                                    ['Motivo cancelación', data.cancel_reason ?? '—'],
                                    [
                                        'Creada',
                                        formatAdminDateTime(data.created_at),
                                    ],
                                    [
                                        'Actualizada',
                                        formatAdminDateTime(data.updated_at),
                                    ],
                                ] as const
                            ).map(([label, value]) => (
                                <div key={label} className="min-w-0">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet)]">
                                        {label}
                                    </p>
                                    <p className="truncate text-sm font-medium text-gray-900">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </>
                ) : null}
            </div>
        </EncargadoPageShell>
    );
}
