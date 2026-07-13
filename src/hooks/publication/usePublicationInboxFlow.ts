'use client';

import { useMemo } from 'react';
import { usePublicationRequests } from '@/hooks/business/usePublication';
import {
    filterProductPublicationRequests,
    publicationRequestReviewComment,
    publicationRequestStatusLabel,
    PUBLICATION_INBOX,
} from '@/lib/business/publication/publicationInbox';
import type { PublicationRequest } from '@/types/domain/publication';

export function usePublicationInboxFlow(enabled = true) {
    const query = usePublicationRequests(enabled);

    const productRequests = useMemo(
        () => filterProductPublicationRequests(query.data?.solicitudes ?? []),
        [query.data?.solicitudes]
    );

    return {
        ...query,
        productRequests,
        isEmpty: !query.isLoading && productRequests.length === 0,
        copy: PUBLICATION_INBOX,
        getStatusLabel: publicationRequestStatusLabel,
        getReviewComment: publicationRequestReviewComment,
    };
}

export type PublicationInboxItem = PublicationRequest;
