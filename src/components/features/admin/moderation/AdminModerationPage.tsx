'use client';

import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import AdminRequestTable from '@/components/features/admin/moderation/AdminRequestTable';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { useAdminModerationInbox } from '@/hooks/admin/useAdminModerationInbox';
import {
    ADMIN_MODERATION_COPY,
    type AdminModerationScope,
} from '@/lib/business/adminModeration';

interface AdminModerationPageProps {
    scope: AdminModerationScope;
}

export default function AdminModerationPage({ scope }: AdminModerationPageProps) {
    const copy =
        scope === 'comercios'
            ? ADMIN_MODERATION_COPY.comercios
            : ADMIN_MODERATION_COPY.productos;
    const inbox = useAdminModerationInbox(scope);

    return (
        <EncargadoPageShell scroll="flow">
            <EncargadoPageHeader title={copy.title} subtitle={copy.subtitle} />
            <EncargadoPageBody className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <TableSearchInput
                        value={inbox.search}
                        onChange={inbox.setSearch}
                        placeholder={ADMIN_MODERATION_COPY.filters.searchPlaceholder}
                        label="Buscar solicitudes"
                    />
                    <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={inbox.onlyManualReview}
                            onChange={(event) =>
                                inbox.setOnlyManualReview(event.target.checked)
                            }
                        />
                        {ADMIN_MODERATION_COPY.filters.onlyManual}
                    </label>
                </div>

                <AdminRequestTable
                    scope={scope}
                    requests={inbox.requests}
                    loading={inbox.isLoading}
                    emptyMessage={copy.empty}
                    hayMas={inbox.hayMas}
                    isFetchingMore={inbox.isFetchingMore}
                    onLoadMore={inbox.loadMore}
                />
            </EncargadoPageBody>
        </EncargadoPageShell>
    );
}
