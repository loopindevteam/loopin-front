"use client";
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CategoriaService } from '@/services/categorias.service';
import { CategoriaProducto, CategoriaApiResponse, RubrosApiResponse, Rubros } from '@/types/CategoriaProducto';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import { useInitialData } from '@/lib/client/InitialDataContext';

interface UseCategoriesReturn {
    categorias: CategoriaProducto[];
    rubros: Rubros[];
    isLoading: boolean;
    isLoadingRubros: boolean;
    error: string | null;
    errorRubros: string | null;
    refresh: () => Promise<void>;
    refreshRubros: () => Promise<void>;
}

export const useCategorias = (): UseCategoriesReturn => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const categoriaService = useMemo(() => new CategoriaService(apiBaseUrl), [apiBaseUrl]);
    const clientInitial = useInitialData();

    // Query para categorías (existente)
    const {
        data: categorias = [],
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['categorias'],
        queryFn: async () => {
            const response: CategoriaApiResponse | CategoriaProducto[] = await categoriaService.getCategorias();

            let categoriasData: CategoriaProducto[] = [];

            if (Array.isArray(response)) {
                categoriasData = response;
            } else if (response.categorias_productos && Array.isArray(response.categorias_productos)) {
                categoriasData = response.categorias_productos;
            } else {
                throw new Error('Estructura de respuesta no válida');
            }

            return categoriasData;
        },
        staleTime: STALE_CATALOG,
        initialData: clientInitial?.categorias,
    });

    // Query para rubros (CORREGIDA)
    const {
        data: rubros = [],
        isLoading: isLoadingRubros,
        error: errorRubros,
        refetch: refetchRubros
    } = useQuery({
        queryKey: ['rubros'],
        queryFn: async () => {
            const response: RubrosApiResponse = await categoriaService.getRubros();
            if (response && response.rubros && Array.isArray(response.rubros)) {
                return response.rubros;
            } else {
                throw new Error('Estructura de respuesta de rubros no válida');
            }
        },
        staleTime: STALE_CATALOG,
        initialData: clientInitial?.rubros,
    });

    const refresh = async () => {
        await refetch();
    };

    const refreshRubros = async () => {
        await refetchRubros();
    };

    return {
        categorias,
        rubros,
        isLoading,
        isLoadingRubros,
        error: error?.message || null,
        errorRubros: errorRubros?.message || null,
        refresh,
        refreshRubros
    };
};