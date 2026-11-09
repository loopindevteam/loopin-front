'use client';

import { useMemo } from 'react';
import { usePublicationRequests } from '@/hooks/business/usePublication';
import { useSucursalEncargado } from '@/hooks/useSucursaEncargado';
import { usePlanEcosystem } from '@/components/business/plan';
import {
    pickPrimaryAccountStatus,
    resolveAccountStatusStrip,
    resolveCommercePublicationState,
    type AccountStatusItem,
    type CommercePublicationState,
} from '@/lib/business/accountStatus';

/**
 * Single resolver for strip / sidebar chip / commerce form badge.
 * `suc_est` comes from React Query (`sucursal-encargado`) so it stays in sync
 * with publication invalidations — not from the localStorage comercio cache.
 */
export function useAccountStatusStrip(enabled = true) {
    const { context } = usePlanEcosystem();
    const { sucursal, loading: sucursalLoading } = useSucursalEncargado({
        enabled,
    });
    const publicationQuery = usePublicationRequests(enabled);

    const sucEst = sucursal?.suc_est ?? null;
    const publicationRequests = useMemo(
        () => publicationQuery.data?.solicitudes ?? [],
        [publicationQuery.data?.solicitudes]
    );

    const items = useMemo(
        () =>
            resolveAccountStatusStrip({
                publicationRequests,
                planContext: context,
                sucEst,
            }),
        [context, publicationRequests, sucEst]
    );

    const primary = useMemo(() => pickPrimaryAccountStatus(items), [items]);

    const commerceState: CommercePublicationState = useMemo(
        () =>
            resolveCommercePublicationState({
                sucEst,
                publicationRequests,
            }),
        [publicationRequests, sucEst]
    );

    return {
        items,
        primary: primary as AccountStatusItem | null,
        commerceState,
        isLoading: publicationQuery.isLoading || sucursalLoading,
        refetchPublications: publicationQuery.refetch,
    };
}
