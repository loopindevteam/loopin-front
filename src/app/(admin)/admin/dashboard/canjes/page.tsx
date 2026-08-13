import { Suspense } from 'react';
import AdminDashboardCanjesView from '@/components/features/admin/dashboard/AdminDashboardCanjesView';
import AdminAnalyticsLoading from '@/components/features/admin/analytics/AdminAnalyticsLoading';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';

export default function AdminDashboardCanjesPage() {
    return (
        <Suspense
            fallback={
                <EncargadoPageShell>
                    <AdminAnalyticsLoading />
                </EncargadoPageShell>
            }
        >
            <AdminDashboardCanjesView />
        </Suspense>
    );
}
