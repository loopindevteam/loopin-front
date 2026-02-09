"use client";
import { useQuery } from '@tanstack/react-query';
import { CuponService } from "@/services/cupon.service";

const cuponService = new CuponService();

export const useTodosCodigosPromocionales = (enabled: boolean = true) => {
    const {
        data: codigosPromocionales = [],
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['todos_codigos_promocionales'],
        queryFn: async () => await cuponService.getTodosCodigosPromocionales(),
        enabled,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: 2,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });

    return {
        codigosPromocionales,
        loading: isLoading,
        error: error?.message || null,
        refetch
    };
};