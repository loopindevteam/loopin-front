import { Suspense } from 'react';
import AdminDashboardCrecimientoView from '@/components/features/admin/dashboard/AdminDashboardCrecimientoView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminDashboardCrecimientoPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminDashboardCrecimientoView />
        </Suspense>
    );
}
