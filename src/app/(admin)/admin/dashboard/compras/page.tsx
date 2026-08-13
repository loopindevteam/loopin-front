import { Suspense } from 'react';
import AdminDashboardComprasView from '@/components/features/admin/dashboard/AdminDashboardComprasView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminDashboardComprasPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminDashboardComprasView />
        </Suspense>
    );
}
