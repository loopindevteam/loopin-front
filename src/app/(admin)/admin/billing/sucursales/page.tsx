import { Suspense } from 'react';
import AdminBillingSucursalesView from '@/components/features/admin/billing/AdminBillingSucursalesView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminBillingSucursalesPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminBillingSucursalesView />
        </Suspense>
    );
}
