'use client';

import { useCallback, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ListSearchDefaults, ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { parseListSearchParamsSync } from '@/lib/server/page/parseListSearchParams';

function parseListSearchParamsFromUrl(
    params: URLSearchParams,
    defaults: ListSearchDefaults = {}
): ListSearchParams {
    const resolved: Record<string, string | undefined> = {};
    params.forEach((value, key) => {
        resolved[key] = value;
    });
    return parseListSearchParamsSync(resolved, defaults);
}

export type UrlParamPatch = {
    cursor?: number | null;
    limite?: number;
    search?: string;
    categoria?: number | null;
    sort?: string | null;
    order?: 'asc' | 'desc';
} & Record<string, string | number | undefined | null>;

export type UseListUrlStateSyncedOptions = ListSearchDefaults;

/**
 * Sincroniza lista con searchParams de la URL.
 * Debe usarse dentro de un boundary Suspense (Next.js App Router).
 */
export function useListUrlStateSynced(options: UseListUrlStateSyncedOptions = {}) {
    const {
        limite: defaultLimite,
        maxLimite: defaultMaxLimite,
        search: defaultSearch,
        categoria: defaultCategoria,
    } = options;

    const searchParams = useSearchParams();
    const pathname = usePathname();
    const router = useRouter();
    const cursorStackRef = useRef<(number | undefined)[]>([]);

    const listDefaults = useMemo((): ListSearchDefaults => {
        const resolved: ListSearchDefaults = {};
        if (defaultLimite !== undefined) resolved.limite = defaultLimite;
        if (defaultMaxLimite !== undefined) resolved.maxLimite = defaultMaxLimite;
        if (defaultSearch !== undefined) resolved.search = defaultSearch;
        if (defaultCategoria !== undefined) resolved.categoria = defaultCategoria;
        return resolved;
    }, [defaultLimite, defaultMaxLimite, defaultSearch, defaultCategoria]);

    const listParams = useMemo(
        () => parseListSearchParamsFromUrl(searchParams, listDefaults),
        [searchParams, listDefaults]
    );

    const replaceParams = useCallback(
        (patch: UrlParamPatch) => {
            const next = applyPatchToSearchParams(searchParams, patch);
            const qs = next.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        },
        [searchParams, pathname, router]
    );

    const setLimite = useCallback(
        (limite: number) => {
            cursorStackRef.current = [];
            replaceParams({ limite, cursor: null });
        },
        [replaceParams]
    );

    const setCursor = useCallback(
        (cursor?: number) => {
            replaceParams({ cursor: cursor ?? null });
        },
        [replaceParams]
    );

    const goNext = useCallback(
        (siguienteCursor: number) => {
            cursorStackRef.current.push(listParams.cursor);
            replaceParams({ cursor: siguienteCursor });
        },
        [listParams.cursor, replaceParams]
    );

    const goPrev = useCallback(() => {
        const prev = cursorStackRef.current.pop();
        replaceParams({ cursor: prev ?? null });
    }, [replaceParams]);

    const canGoBack = cursorStackRef.current.length > 0;

    const setSearch = useCallback(
        (search: string) => {
            cursorStackRef.current = [];
            replaceParams({ search, cursor: null });
        },
        [replaceParams]
    );

    const setCategoria = useCallback(
        (categoria: number | null) => {
            cursorStackRef.current = [];
            replaceParams({ categoria, cursor: null });
        },
        [replaceParams]
    );

    const setSorting = useCallback(
        (sortBy: string | undefined, order: 'asc' | 'desc' = 'asc') => {
            cursorStackRef.current = [];
            replaceParams({
                sort: sortBy ?? null,
                order,
                cursor: null,
            });
        },
        [replaceParams]
    );

    const getParam = useCallback(
        (key: string) => searchParams.get(key),
        [searchParams]
    );

    const setParam = useCallback(
        (key: string, value: string | null) => {
            cursorStackRef.current = [];
            replaceParams({ [key]: value, cursor: null });
        },
        [replaceParams]
    );

    return {
        listParams,
        searchParams,
        replaceParams,
        setLimite,
        setCursor,
        goNext,
        goPrev,
        canGoBack,
        setSearch,
        setCategoria,
        setSorting,
        getParam,
        setParam,
    };
}

const LIST_URL_RESERVED_KEYS = new Set([
    'cursor',
    'limite',
    'limit',
    'search',
    'categoria',
    'sort',
    'order',
]);

function applyPatchToSearchParams(
    current: URLSearchParams,
    patch: UrlParamPatch
): URLSearchParams {
    const next = new URLSearchParams(current.toString());
    const setOrDelete = (key: string, value: string | number | undefined | null) => {
        if (value === undefined) return;
        if (value === null || value === '') next.delete(key);
        else next.set(key, String(value));
    };

    if ('cursor' in patch) {
        setOrDelete('cursor', patch.cursor ?? null);
    }
    if ('limite' in patch) {
        setOrDelete('limite', patch.limite);
        next.delete('limit');
    }
    if ('search' in patch) setOrDelete('search', patch.search);
    if ('categoria' in patch) setOrDelete('categoria', patch.categoria ?? null);
    if ('sort' in patch) setOrDelete('sort', patch.sort ?? null);
    if ('order' in patch) setOrDelete('order', patch.order);

    next.delete('page');
    next.delete('limit');

    for (const [key, value] of Object.entries(patch)) {
        if (LIST_URL_RESERVED_KEYS.has(key)) continue;
        setOrDelete(key, value as string | number | undefined | null);
    }

    return next;
}
