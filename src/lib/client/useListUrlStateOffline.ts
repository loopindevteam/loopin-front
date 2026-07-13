'use client';

import { useCallback, useMemo } from 'react';
import type {
    ListSearchDefaults,
    ListSearchParams,
} from '@/lib/server/page/parseListSearchParams';
import { parseListSearchParamsSync } from '@/lib/server/page/parseListSearchParams';
import type { UrlParamPatch } from '@/lib/client/useListUrlStateSynced';

export interface UseListUrlStateOfflineOptions extends ListSearchDefaults {}

const noop = () => {};

/**
 * Estado de lista fijo sin leer la URL.
 * No usa useSearchParams — seguro fuera de Suspense.
 */
export function useListUrlStateOffline(
    options: UseListUrlStateOfflineOptions = {}
) {
    const {
        limite: defaultLimite,
        maxLimite: _maxLimite,
        search: defaultSearch,
        categoria: defaultCategoria,
    } = options;

    const listParams = useMemo((): ListSearchParams => {
        return parseListSearchParamsSync(
            {},
            {
                limite: defaultLimite,
                search: defaultSearch,
                categoria: defaultCategoria,
            }
        );
    }, [defaultLimite, defaultSearch, defaultCategoria]);

    const replaceParams = useCallback((_patch: UrlParamPatch) => noop(), []);

    return {
        listParams,
        searchParams: new URLSearchParams(),
        replaceParams,
        setLimite: noop,
        setCursor: noop,
        goNext: noop,
        goPrev: noop,
        canGoBack: false,
        setSearch: noop,
        setCategoria: noop,
        setSorting: noop,
        getParam: (_key: string) => null as string | null,
        setParam: noop,
    };
}
