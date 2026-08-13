import { useCallback, useMemo, useState } from 'react';
import { useUserSearchParamsOptional } from '@/lib/client/UserSearchParamsContext';

export function useProductFilters() {
    const urlParams = useUserSearchParamsOptional();
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

    const searchTerm = urlParams?.searchTerm ?? '';
    const pointsSortOrder = urlParams?.pointsSortOrder ?? 'none';

    const setSearchTerm = useMemo(
        () => urlParams?.setSearchTerm ?? (() => {}),
        [urlParams]
    );
    const togglePointsSort = useMemo(
        () => urlParams?.togglePointsSort ?? (() => {}),
        [urlParams]
    );

    const toggleAdvancedFilters = useCallback(() => {
        setShowAdvancedFilters((prev) => !prev);
    }, []);

    const clearFilters = useCallback(() => {
        if (urlParams) {
            urlParams.clearSearchTerm();
            urlParams.setCategoria(null);
            urlParams.clearPointsSort();
        }
        setShowAdvancedFilters(false);
    }, [urlParams]);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchTerm(e.target.value);
        },
        [setSearchTerm]
    );

    const sortIcon = pointsSortOrder === 'asc' ? 'up' : pointsSortOrder === 'desc' ? 'down' : 'minus';

    const sortTitle =
        pointsSortOrder === 'asc'
            ? 'Ordenar por puntos: Mayor a menor'
            : pointsSortOrder === 'desc'
                ? 'Quitar ordenamiento'
                : 'Ordenar por puntos: Menor a mayor';

    return {
        searchTerm,
        pointsSortOrder,
        showAdvancedFilters,
        sortIcon,
        sortTitle,
        handleChange,
        togglePointsSort,
        toggleAdvancedFilters,
        clearFilters,
    };
}
