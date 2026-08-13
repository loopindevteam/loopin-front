import { Suspense } from 'react';
import AdminBillingSuscripcionesView from '@/components/features/admin/billing/AdminBillingSuscripcionesView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminBillingSuscripcionesPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminBillingSuscripcionesView />
        </Suspense>
    );
}
