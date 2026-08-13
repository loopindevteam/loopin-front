import { Suspense } from 'react';
import AdminDashboardOperacionesView from '@/components/features/admin/dashboard/AdminDashboardOperacionesView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminDashboardOperacionesPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminDashboardOperacionesView />
        </Suspense>
    );
}
