"use client";

import { useQuery } from '@tanstack/react-query';

import { CuponService } from "@/services/cupon.service";

import type { CodigoPromocional } from '@/types/codigos';

import { STALE_CATALOG } from '@/lib/react-query/queryConfig';



const cuponService = new CuponService();



export const useTodosCodigosPromocionales = (

    enabled: boolean = true,

    initialData?: CodigoPromocional[]

) => {

    const {

        data: codigosPromocionales = [],

        isLoading,

        error,

        refetch

    } = useQuery({

        queryKey: ['todos_codigos_promocionales'],

        queryFn: async () => await cuponService.getTodosCodigosPromocionales(),

        enabled,

        initialData,

        staleTime: STALE_CATALOG,

    });



    return {

        codigosPromocionales,

        loading: initialData ? false : isLoading,

        error: error?.message || null,

        refetch

    };

};

