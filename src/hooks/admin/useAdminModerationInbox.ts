'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PublicationApi } from '@/api/endpoints/publication';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import {
    ADMIN_STATUS_UNDER_REVIEW,
    tipSolForScope,
    type AdminModerationScope,
} from '@/lib/business/adminModeration';
import { toApiDomainError } from '@/types/api/domain-error';
import type { PublicationRequest } from '@/types/domain/publication';

const publicationApi = new PublicationApi();
const DEFAULT_LIMIT = 20;

export function useAdminModerationInbox(scope: AdminModerationScope) {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [onlyManualReview, setOnlyManualReview] = useState(false);
    const [cursor, setCursor] = useState<number | null>(null);
    const [accumulated, setAccumulated] = useState<PublicationRequest[]>([]);

    useEffect(() => {
        const handle = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 300);
        return () => window.clearTimeout(handle);
    }, [search]);

    useEffect(() => {
        setCursor(null);
        setAccumulated([]);
    }, [scope, debouncedSearch, onlyManualReview]);

    const queryParams = useMemo(
        () => ({
            id_tip_sol: tipSolForScope(scope),
            id_est_sol: ADMIN_STATUS_UNDER_REVIEW,
            q: debouncedSearch || undefined,
            requiere_revision_manual: onlyManualReview || undefined,
            cursor,
            limite: DEFAULT_LIMIT,
        }),
        [scope, debouncedSearch, onlyManualReview, cursor]
    );

    const query = useQuery({
        queryKey: businessQueryKeys.publication.requests(queryParams),
        queryFn: async () => {
            try {
                return await publicationApi.getRequests(queryParams);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        staleTime: 60_000,
    });

    useEffect(() => {
        if (!query.data) return;
        setAccumulated((prev) => {
            if (cursor == null) return query.data.solicitudes;
            const seen = new Set(prev.map((item) => item.id_sol_pub));
            const next = query.data.solicitudes.filter(
                (item) => !seen.has(item.id_sol_pub)
            );
            return [...prev, ...next];
        });
    }, [query.data, cursor]);

    const hayMas = query.data?.paginacion?.hay_mas ?? false;
    const nextCursor = query.data?.paginacion?.siguiente_cursor ?? null;

    const loadMore = useCallback(() => {
        if (!hayMas || nextCursor == null || query.isFetching) return;
        setCursor(nextCursor);
    }, [hayMas, nextCursor, query.isFetching]);

    const refetch = useCallback(async () => {
        setCursor(null);
        setAccumulated([]);
        await query.refetch();
    }, [query]);

    return {
        requests: accumulated,
        isLoading: query.isLoading && cursor == null,
        isFetchingMore: query.isFetching && cursor != null,
        isError: query.isError,
        error: query.error,
        refetch,
        isEmpty: !query.isLoading && accumulated.length === 0,
        search,
        setSearch,
        onlyManualReview,
        setOnlyManualReview,
        hayMas,
        loadMore,
    };
}
