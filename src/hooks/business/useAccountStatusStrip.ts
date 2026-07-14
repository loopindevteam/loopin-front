'use client';

import { useMemo } from 'react';
import { usePublicationRequests } from '@/hooks/business/usePublication';
import { useComercioData } from '@/hooks/useComercioEncargado';
import { usePlanEcosystem } from '@/components/business/plan';
import {
    pickPrimaryAccountStatus,
    resolveAccountStatusStrip,
    resolveCommercePublicationState,
    type AccountStatusItem,
    type CommercePublicationState,
} from '@/lib/business/accountStatus';

export function useAccountStatusStrip(enabled = true) {
    const { context } = usePlanEcosystem();
    const { comercioData } = useComercioData();
    const publicationQuery = usePublicationRequests(enabled);

    const sucEst = comercioData?.suc_est ?? null;

    const items = useMemo(
        () =>
            resolveAccountStatusStrip({
                publicationRequests: publicationQuery.data?.solicitudes ?? [],
                planContext: context,
                sucEst,
            }),
        [context, publicationQuery.data?.solicitudes, sucEst]
    );

    const primary = useMemo(() => pickPrimaryAccountStatus(items), [items]);

    const commerceState: CommercePublicationState = useMemo(
        () =>
            resolveCommercePublicationState({
                sucEst,
                publicationRequests: publicationQuery.data?.solicitudes ?? [],
            }),
        [publicationQuery.data?.solicitudes, sucEst]
    );

    return {
        items,
        primary: primary as AccountStatusItem | null,
        commerceState,
        isLoading: publicationQuery.isLoading,
        refetchPublications: publicationQuery.refetch,
    };
}
