import { Suspense } from 'react';
import AdminBillingSuscripcionPagosView from '@/components/features/admin/billing/AdminBillingSuscripcionPagosView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

type PageProps = {
    params: Promise<{ susId: string }>;
};

export default async function AdminBillingSuscripcionPagosPage({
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
            <AdminBillingSuscripcionPagosView susId={susId} />
        </Suspense>
    );
}
