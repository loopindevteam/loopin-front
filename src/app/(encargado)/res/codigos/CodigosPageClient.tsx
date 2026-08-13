"use client";



import { Suspense } from "react";

import dynamic from "next/dynamic";

import type { ListSearchParams } from "@/lib/server/page/parseListSearchParams";

import type { ApiResponsePromocional, ApiResponsePuntos } from "@/types/codigos";
import type { ProductoApiResponse } from "@/types/product";
import type { CuponView } from "@/types/codigos";

import { RouteChunkFallback } from "@/components/ui/RouteChunkFallback";
import EncargadoPageShell from "@/components/layouts/encargado/EncargadoPageShell";



const CuponTable = dynamic(

    () =>

        import("@/components/modules/CuponTable").then((m) => ({

            default: m.CuponTable,

        })),

    {

        loading: () => (

            <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />

        ),

    }

);



export interface CodigosInitialData {
    cuponesPromocionales: ApiResponsePromocional;
    cuponesPuntos: ApiResponsePuntos;
    productosEncargado: ProductoApiResponse;
    productCatByName: Record<string, number>;
    initialSlice: {
        data: CuponView[];
        paginacion: {
            limite: number;
            hay_mas: boolean;
            siguiente_cursor: number | null;
            total: number;
            count: number;
        };
    };
}



interface CodigosPageClientProps {

    initialData: CodigosInitialData;

    listParams: ListSearchParams;

    estadoPromocional: number;

    estadoPuntos: number;

}



function CodigosTableInner({

    initialData,

    listParams,

    estadoPromocional,

    estadoPuntos,

}: CodigosPageClientProps) {

    return (

        <CuponTable
            initialPageSize={listParams.limite}
            encargadoId={1}
            initialPromocionales={initialData.cuponesPromocionales}
            initialPuntos={initialData.cuponesPuntos}
            initialListParams={listParams}
            estadoPromocional={estadoPromocional}
            estadoPuntos={estadoPuntos}
            productCatByName={initialData.productCatByName}
            initialSlice={initialData.initialSlice}
        />

    );

}



export default function CodigosPageClient(props: CodigosPageClientProps) {

    return (
        <EncargadoPageShell>
            <Suspense

            fallback={

                <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />

            }

        >

            <CodigosTableInner {...props} />

        </Suspense>
        </EncargadoPageShell>
    );
}
