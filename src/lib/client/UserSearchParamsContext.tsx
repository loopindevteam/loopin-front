'use client';

import {
    createContext,
    use,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    Suspense,
} from 'react';
import { useListUrlState } from '@/lib/client/useListUrlState';
import type { ListSearchDefaults } from '@/lib/server/page/parseListSearchParams';
import {
    nextSortOrder,
    parseCategoriaParam,
    parseCuponesTabParam,
    parseNameOrderParam,
    parseSortPointsParam,
    type CatalogSortOrder,
    type CuponesTab,
} from '@/lib/client/parseUserCatalogParams';

export interface UserSearchParamsContextValue {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    clearSearchTerm: () => void;
    nameOrder: CatalogSortOrder;
    toggleNameOrder: () => void;
    categoria: number | null;
    setCategoria: (id: number | null) => void;
    pointsSortOrder: CatalogSortOrder;
    togglePointsSort: () => void;
    clearPointsSort: () => void;
    tab: CuponesTab;
    setTab: (tab: CuponesTab) => void;
}

const UserSearchParamsContext = createContext<UserSearchParamsContextValue | null>(
    null
);

interface UserSearchParamsProviderProps {
    children: ReactNode;
    listDefaults?: ListSearchDefaults;
}

const SEARCH_DEBOUNCE_MS = 350;

function UserSearchParamsProviderInner({
    children,
    listDefaults,
}: UserSearchParamsProviderProps) {
    const urlState = useListUrlState(listDefaults ?? { enabled: true });

    const urlSearchTerm = urlState.listParams.search;
    // El input necesita responder al instante, pero urlState.setSearch hace
    // un router.replace() por debajo (re-render + refetch en cascada) - sin
    // debounce, cada tecla dispara una navegación completa. searchTerm acá
    // es estado local para que tipear se sienta instantáneo; el valor que
    // realmente llega a la URL (y dispara la búsqueda) se debounce aparte.
    const [searchTerm, setSearchTermState] = useState(urlSearchTerm);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setSearchTermState(urlSearchTerm);
    }, [urlSearchTerm]);

    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    const nameOrder = parseNameOrderParam(urlState.getParam('nameOrder') ?? undefined);
    const pointsSortOrder = parseSortPointsParam(
        urlState.getParam('sortPoints') ?? undefined
    );
    const categoria = parseCategoriaParam(urlState.getParam('categoria') ?? undefined);
    const tab = parseCuponesTabParam(urlState.getParam('tab') ?? undefined);

    const setSearchTerm = useCallback(
        (term: string) => {
            setSearchTermState(term);
            if (debounceRef.current) clearTimeout(debounceRef.current);
            debounceRef.current = setTimeout(() => {
                urlState.setSearch(term);
            }, SEARCH_DEBOUNCE_MS);
        },
        [urlState]
    );

    const clearSearchTerm = useCallback(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        setSearchTermState('');
        urlState.setSearch('');
    }, [urlState]);

    const toggleNameOrder = useCallback(() => {
        const next = nextSortOrder(nameOrder);
        urlState.setParam('nameOrder', next === 'none' ? null : next);
    }, [nameOrder, urlState]);

    const setCategoria = useCallback(
        (id: number | null) => {
            urlState.setParam('categoria', id ? String(id) : null);
        },
        [urlState]
    );

    const togglePointsSort = useCallback(() => {
        const next = nextSortOrder(pointsSortOrder);
        urlState.setParam('sortPoints', next === 'none' ? null : next);
    }, [pointsSortOrder, urlState]);

    const clearPointsSort = useCallback(() => {
        urlState.setParam('sortPoints', null);
    }, [urlState]);

    const setTab = useCallback(
        (nextTab: CuponesTab) => {
            urlState.setParam('tab', nextTab === 'activos' ? null : nextTab);
        },
        [urlState]
    );

    const value = useMemo(
        () => ({
            searchTerm,
            setSearchTerm,
            clearSearchTerm,
            nameOrder,
            toggleNameOrder,
            categoria,
            setCategoria,
            pointsSortOrder,
            togglePointsSort,
            clearPointsSort,
            tab,
            setTab,
        }),
        [
            searchTerm,
            setSearchTerm,
            clearSearchTerm,
            nameOrder,
            toggleNameOrder,
            categoria,
            setCategoria,
            pointsSortOrder,
            togglePointsSort,
            clearPointsSort,
            tab,
            setTab,
        ]
    );

    return (
        <UserSearchParamsContext.Provider value={value}>
            {children}
        </UserSearchParamsContext.Provider>
    );
}

export function UserSearchParamsProvider(props: UserSearchParamsProviderProps) {
    return (
        <Suspense fallback={null}>
            <UserSearchParamsProviderInner {...props} />
        </Suspense>
    );
}

export function useUserSearchParams(): UserSearchParamsContextValue {
    const ctx = use(UserSearchParamsContext);
    if (!ctx) {
        throw new Error(
            'useUserSearchParams must be used within UserSearchParamsProvider'
        );
    }
    return ctx;
}

export function useUserSearchParamsOptional(): UserSearchParamsContextValue | null {
    return use(UserSearchParamsContext);
}
