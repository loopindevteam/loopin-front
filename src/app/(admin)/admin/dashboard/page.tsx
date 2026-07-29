import { Suspense } from 'react';
import AdminDashboardResumenView from '@/components/features/admin/dashboard/AdminDashboardResumenView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminDashboardPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminDashboardResumenView />
        </Suspense>
    );
}
