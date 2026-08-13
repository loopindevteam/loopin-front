"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getComecioByEncargado } from "@/api/restaurantesFetch";
import { Sucursal } from "@/types/sucursal";
import { useInitialData } from "@/lib/client/InitialDataContext";
import { STALE_DEFAULT } from "@/lib/react-query/queryConfig";

const COMERCIO_QUERY_KEY = ["comercio-encargado"] as const;

export const useComercioData = () => {
    const { isAuthenticated, userRole, token } = useAuth();
    const clientInitial = useInitialData();
    const queryClient = useQueryClient();

    const enabled =
        isAuthenticated &&
        (userRole === "encargado" || userRole === "operativo") &&
        !!token;

    const {
        data: comercioData = null,
        isLoading: loading,
        error: queryError,
        refetch,
    } = useQuery({
        queryKey: COMERCIO_QUERY_KEY,
        queryFn: async () => {
            const response = await getComecioByEncargado(token!);
            return response.sucursal ?? null;
        },
        enabled,
        initialData: clientInitial?.comercioEncargado?.sucursal ?? undefined,
        staleTime: STALE_DEFAULT,
    });

    const refetchComercio = useCallback(async (): Promise<Sucursal | null> => {
        const result = await refetch();
        return result.data ?? null;
    }, [refetch]);

    const clearComercioData = useCallback(() => {
        queryClient.removeQueries({ queryKey: COMERCIO_QUERY_KEY });
    }, [queryClient]);

    return {
        comercioData,
        loading,
        error: queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null,
        refetchComercio,
        clearComercioData,
    };
};
