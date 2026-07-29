import { Suspense } from 'react';
import AdminBillingSuscripcionDetalleView from '@/components/features/admin/billing/AdminBillingSuscripcionDetalleView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

type PageProps = {
    params: Promise<{ susId: string }>;
};

export default async function AdminBillingSuscripcionDetallePage({
    params,
}: PageProps) {
    const { susId: susIdRaw } = await params;
    const susId = Number(susIdRaw);

    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminBillingSuscripcionDetalleView susId={susId} />
        </Suspense>
    );
}
