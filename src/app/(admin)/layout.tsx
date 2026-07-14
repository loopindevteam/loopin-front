import { requireCapability } from '@/lib/server/auth/requireAuth';
import AdminLayoutShell from '@/components/layouts/admin/AdminLayoutShell';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireCapability('moderate_publication', '/login');

    return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
