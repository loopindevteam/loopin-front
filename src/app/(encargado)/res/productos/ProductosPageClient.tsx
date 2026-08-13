'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import type { ProductoApiResponse } from '@/types/product';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { RouteChunkFallback } from '@/components/ui/RouteChunkFallback';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { PublicationInboxSkeleton } from '@/components/features/publication/PublicationInboxSkeleton';

const PublicationRequestsPanel = dynamic(
    () => import('@/components/features/publication/PublicationRequestsPanel'),
    { loading: () => <PublicationInboxSkeleton /> }
);

const ProductoTable = dynamic(
    () =>
        import('@/components/modules/ProductoTable').then((m) => ({
            default: m.ProductoTable,
        })),
    {
        loading: () => (
            <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
        ),
    }
);

interface ProductosPageClientProps {
    initialApiPage: ProductoApiResponse;
    initialTableData: ProductoApiResponse;
    listParams: ListSearchParams;
}

function ProductosTableInner({
    initialApiPage,
    initialTableData,
    listParams,
}: ProductosPageClientProps) {
    return (
        <ProductoTable
            initialPageSize={listParams.limite}
            initialApiPage={initialApiPage}
            initialServerData={initialTableData}
            initialListParams={listParams}
            syncUrl
        />
    );
}

export default function ProductosPageClient(props: ProductosPageClientProps) {
    const { canManagePublication } = useEncargadoCapabilities();

    return (
        <EncargadoPageShell>
            {canManagePublication ? (
                <div className="mb-4 min-h-24">
                    <Suspense fallback={<PublicationInboxSkeleton />}>
                        <PublicationRequestsPanel />
                    </Suspense>
                </div>
            ) : null}
            <Suspense
                fallback={
                    <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
                }
            >
                <ProductosTableInner {...props} />
            </Suspense>
        </EncargadoPageShell>
    );
}
