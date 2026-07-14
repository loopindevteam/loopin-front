'use client';

import { useMemo } from 'react';
import { usePublicationRequests } from '@/hooks/business/usePublication';
import {
    partitionPublicationInbox,
    publicationRequestReviewComment,
    publicationRequestStatusLabel,
    publicationRequestSubjectLabel,
    PUBLICATION_INBOX,
} from '@/lib/business/publication/publicationInbox';
import type { PublicationRequest } from '@/types/domain/publication';

export function usePublicationInboxFlow(enabled = true) {
    const query = usePublicationRequests(enabled);

    const { pending, history, requests } = useMemo(() => {
        const all = query.data?.solicitudes ?? [];
        const partitioned = partitionPublicationInbox(all);
        return {
            requests: [...partitioned.pending, ...partitioned.history],
            pending: partitioned.pending,
            history: partitioned.history,
        };
    }, [query.data?.solicitudes]);

    return {
        ...query,
        requests,
        pending,
        history,
        productRequests: requests,
        isEmpty: !query.isLoading && requests.length === 0,
        hasPending: pending.length > 0,
        hasHistory: history.length > 0,
        copy: PUBLICATION_INBOX,
        getStatusLabel: publicationRequestStatusLabel,
        getReviewComment: publicationRequestReviewComment,
        getSubjectLabel: publicationRequestSubjectLabel,
    };
}

export type PublicationInboxItem = PublicationRequest;
