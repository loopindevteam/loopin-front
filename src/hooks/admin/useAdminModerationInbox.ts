'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PublicationApi } from '@/api/endpoints/publication';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import {
    emptyMessageForAdminFilter,
    idEstSolForStatusFilter,
    tipSolForScope,
    type AdminManualReviewFilter,
    type AdminModerationScope,
    type AdminStatusFilter,
} from '@/lib/business/adminModeration';
import { toApiDomainError } from '@/types/api/domain-error';
import type { CursorPaginationState } from '@/types/api/common.types';
import type { PublicationRequest } from '@/types/domain/publication';

const publicationApi = new PublicationApi();
const DEFAULT_LIMIT = 20;

export function useAdminModerationInbox(scope: AdminModerationScope) {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<AdminStatusFilter>('under_review');
    const [manualReviewFilter, setManualReviewFilter] =
        useState<AdminManualReviewFilter>('all');
    const [limite, setLimiteState] = useState(DEFAULT_LIMIT);
    const [cursor, setCursor] = useState<number | null>(null);
    const [cursorStack, setCursorStack] = useState<(number | null)[]>([]);

    useEffect(() => {
        const handle = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 300);
        return () => window.clearTimeout(handle);
    }, [search]);

    const resetPagination = useCallback(() => {
        setCursor(null);
        setCursorStack([]);
    }, []);

    useEffect(() => {
        resetPagination();
    }, [
        scope,
        debouncedSearch,
        statusFilter,
        manualReviewFilter,
        limite,
        resetPagination,
    ]);

    const onlyManualReview = manualReviewFilter === 'manual';

    const queryParams = useMemo(
        () => ({
            id_tip_sol: tipSolForScope(scope),
            id_est_sol: idEstSolForStatusFilter(statusFilter),
            q: debouncedSearch || undefined,
            requiere_revision_manual: onlyManualReview || undefined,
            cursor,
            limite,
        }),
        [
            scope,
            debouncedSearch,
            statusFilter,
            onlyManualReview,
            cursor,
            limite,
        ]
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
        placeholderData: (previous) => previous,
    });

    const requests: PublicationRequest[] = query.data?.solicitudes ?? [];
    const hayMas = query.data?.paginacion?.hay_mas ?? false;
    const nextCursor = query.data?.paginacion?.siguiente_cursor ?? null;

    const pagination: CursorPaginationState = useMemo(
        () => ({
            limite,
            hay_mas: hayMas,
            siguiente_cursor: nextCursor,
            canGoBack: cursorStack.length > 0,
            count: requests.length,
        }),
        [limite, hayMas, nextCursor, cursorStack.length, requests.length]
    );

    const goNext = useCallback(
        (siguienteCursor: number) => {
            if (!hayMas || query.isFetching) return;
            setCursorStack((prev) => [...prev, cursor]);
            setCursor(siguienteCursor);
        },
        [cursor, hayMas, query.isFetching]
    );

    const goPrev = useCallback(() => {
        if (cursorStack.length === 0 || query.isFetching) return;
        setCursorStack((prev) => {
            const next = [...prev];
            const previousCursor = next.pop() ?? null;
            setCursor(previousCursor);
            return next;
        });
    }, [cursorStack.length, query.isFetching]);

    const setLimite = useCallback((next: number) => {
        setLimiteState(next);
    }, []);

    const refetch = useCallback(async () => {
        resetPagination();
        // throwOnError: el "Refrescar" de la tabla tiene que enterarse si falló.
        await queryClient.invalidateQueries(
            { queryKey: businessQueryKeys.publication.requests() },
            { throwOnError: true }
        );
    }, [queryClient, resetPagination]);

    const errorMessage =
        query.error instanceof Error
            ? query.error.message
            : query.isError
              ? 'No pudimos cargar las solicitudes. Intentá de nuevo en unos minutos.'
              : null;

    return {
        requests,
        isLoading: query.isLoading && !query.data,
        isError: query.isError,
        error: errorMessage,
        refetch,
        isEmpty: !query.isLoading && requests.length === 0,
        emptyMessage: emptyMessageForAdminFilter(scope, statusFilter),
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        manualReviewFilter,
        setManualReviewFilter,
        pagination,
        setLimite,
        goNext,
        goPrev,
    };
}
