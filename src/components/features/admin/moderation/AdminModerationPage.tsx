'use client';

import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import AdminRequestTable from '@/components/features/admin/moderation/AdminRequestTable';
import type { AdminModerationScope } from '@/lib/business/adminModeration';

interface AdminModerationPageProps {
    scope: AdminModerationScope;
}

export default function AdminModerationPage({ scope }: AdminModerationPageProps) {
    return (
        <EncargadoPageShell>
            <AdminRequestTable scope={scope} />
        </EncargadoPageShell>
    );
}
