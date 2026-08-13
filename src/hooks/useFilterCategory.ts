import { useCallback, useMemo } from 'react';
import { useCategorias } from '@/hooks/useCategoria';
import { useUserSearchParamsOptional } from '@/lib/client/UserSearchParamsContext';
import type { Rubros } from '@/types/CategoriaProducto';

const formatRubros = (rubros: Rubros[]) =>
    rubros.map((rubro) => ({
        id: rubro.rub_id,
        label: rubro.rub_nom,
    }));

export function useFilterCategory() {
    const { rubros, isLoadingRubros, errorRubros } = useCategorias();
    const urlParams = useUserSearchParamsOptional();

    const selectedCategoryId = urlParams?.categoria ?? null;
    const pointsSortOrder = urlParams?.pointsSortOrder ?? 'none';

    const handleCategoryChange = useCallback(
        (value: string | number) => {
            if (!urlParams) return;
            if (value === 0 || value === '0') {
                urlParams.setCategoria(null);
            } else {
                const categoryId = typeof value === 'number' ? value : Number(value);
                urlParams.setCategoria(categoryId);
            }
        },
        [urlParams]
    );

    const formattedRubros = useMemo(() => formatRubros(rubros), [rubros]);

    const allCategories = useMemo(
        () => [{ id: null, label: 'Todas' }, ...formattedRubros],
        [formattedRubros]
    );

    const selectOptions = useMemo(
        () =>
            allCategories.map((category) => ({
                value: category.id || 0,
                label: category.label,
            })),
        [allCategories]
    );

    const selectedValue = selectedCategoryId || 0;

    const defaultOptions = useMemo(() => [{ value: 0, label: 'Todas' }], []);

    return {
        isLoadingRubros,
        errorRubros,
        pointsSortOrder,
        selectedValue,
        selectOptions,
        defaultOptions,
        handleCategoryChange,
    };
}
