'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import {
    useListUrlState,
    type UseListUrlStateOptions,
} from '@/lib/client/useListUrlState';
import {
    listParamsSignature,
    resolveEffectiveListParams,
} from '@/lib/client/resolveEffectiveListParams';

const SEARCH_DEBOUNCE_MS = 300;

type OptimisticPatch = Partial<
    Pick<
        ListSearchParams,
        'search' | 'categoria' | 'sort' | 'order' | 'cursor' | 'limite'
    >
>;

function patchCaughtUp(
    patch: OptimisticPatch,
    url: ListSearchParams
): boolean {
    for (const key of Object.keys(patch) as (keyof OptimisticPatch)[]) {
        const value = patch[key];
        if (value === undefined) continue;
        if (key === 'categoria') {
            if ((value ?? undefined) !== (url.categoria ?? undefined)) return false;
            continue;
        }
        if (key === 'cursor') {
            if ((value ?? undefined) !== (url.cursor ?? undefined)) return false;
            continue;
        }
        if (key === 'search') {
            if (value !== url.search) return false;
            continue;
        }
        if (url[key] !== value) return false;
    }
    return true;
}

function mergeListParams(
    url: ListSearchParams,
    patch: OptimisticPatch
): ListSearchParams {
    if (Object.keys(patch).length === 0) return url;

    return {
        ...url,
        limite: patch.limite ?? url.limite,
        cursor: 'cursor' in patch ? patch.cursor : url.cursor,
        search: 'search' in patch ? patch.search! : url.search,
        categoria: 'categoria' in patch ? patch.categoria : url.categoria,
        sort: 'sort' in patch ? patch.sort : url.sort,
        order: patch.order ?? url.order,
    };
}

export interface UseEffectiveListParamsOptions extends UseListUrlStateOptions {
    /** Prefetch RSC — rellena params cuando la URL aún no sincronizó */
    serverListParams?: ListSearchParams;
}

/**
 * URL como fuente de verdad + overrides optimistas para filtros locales.
 * Paginación: cursor + limite (API). Filtros: search/categoria/sort (local).
 */
export function useEffectiveListParams(options: UseEffectiveListParamsOptions = {}) {
    const { enabled = true, serverListParams, ...urlOptions } = options;
    const urlState = useListUrlState({ enabled, ...urlOptions });

    const [optimistic, setOptimistic] = useState<OptimisticPatch>({});
    const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const urlParamsSignature = listParamsSignature(urlState.listParams);

    useEffect(() => {
        setOptimistic((prev) => {
            if (Object.keys(prev).length === 0) return prev;
            return patchCaughtUp(prev, urlState.listParams) ? {} : prev;
        });
    }, [urlParamsSignature, urlState.listParams]);

    const liveListParams = useMemo(
        () => mergeListParams(urlState.listParams, optimistic),
        [urlState.listParams, optimistic]
    );

    const effectiveListParams = useMemo(
        () =>
            resolveEffectiveListParams(
                liveListParams,
                urlState.listParams,
                serverListParams
            ),
        [liveListParams, urlState.listParams, serverListParams]
    );

    const applyOptimistic = useCallback((patch: OptimisticPatch) => {
        setOptimistic((prev) => ({ ...prev, ...patch }));
    }, []);

    const setSearch = useCallback(
        (search: string) => {
            if (!enabled) return;
            applyOptimistic({ search, cursor: undefined });
            if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current);
            }
            searchDebounceRef.current = setTimeout(() => {
                urlState.setSearch(search);
            }, SEARCH_DEBOUNCE_MS);
        },
        [enabled, applyOptimistic, urlState]
    );

    const flushSearch = useCallback(() => {
        if (searchDebounceRef.current) {
            clearTimeout(searchDebounceRef.current);
            searchDebounceRef.current = null;
        }
    }, []);

    const setLimite = useCallback(
        (limite: number) => {
            if (!enabled) return;
            applyOptimistic({ limite, cursor: undefined });
            urlState.setLimite(limite);
        },
        [enabled, applyOptimistic, urlState]
    );

    const goNext = useCallback(
        (siguienteCursor: number) => {
            if (!enabled) return;
            applyOptimistic({ cursor: siguienteCursor });
            urlState.goNext(siguienteCursor);
        },
        [enabled, applyOptimistic, urlState]
    );

    const goPrev = useCallback(() => {
        if (!enabled) return;
        const stackLen = urlState.canGoBack;
        if (!stackLen) return;
        urlState.goPrev();
        setOptimistic({});
    }, [enabled, urlState]);

    const setCategoria = useCallback(
        (categoria: number | null) => {
            if (!enabled) return;
            applyOptimistic({
                categoria: categoria ?? undefined,
                cursor: undefined,
            });
            urlState.setCategoria(categoria);
        },
        [enabled, applyOptimistic, urlState]
    );

    const setSorting = useCallback(
        (sortBy: string | undefined, order: 'asc' | 'desc' = 'asc') => {
            if (!enabled) return;
            applyOptimistic({
                sort: sortBy,
                order,
                cursor: undefined,
            });
            urlState.setSorting(sortBy, order);
        },
        [enabled, applyOptimistic, urlState]
    );

    return {
        listParams: urlState.listParams,
        effectiveListParams,
        searchParams: urlState.searchParams,
        replaceParams: urlState.replaceParams,
        setSearch,
        setLimite,
        goNext,
        goPrev,
        canGoBack: urlState.canGoBack,
        setCategoria,
        setSorting,
        getParam: urlState.getParam,
        setParam: urlState.setParam,
        flushSearch,
    };
}
