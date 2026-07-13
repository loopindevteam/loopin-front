"use client";



import { Suspense } from "react";

import dynamic from "next/dynamic";

import type { ListSearchParams } from "@/lib/server/page/parseListSearchParams";

import type { ClienteApiResponse } from "@/types/clienteCompleto";

import { RouteChunkFallback } from "@/components/ui/RouteChunkFallback";
import EncargadoPageShell from "@/components/layouts/encargado/EncargadoPageShell";



const ClienteTable = dynamic(

    () =>

        import("@/components/ClienTable").then((m) => ({

            default: m.ClienteTable,

        })),

    {

        loading: () => (

            <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />

        ),

    }

);



interface ClientesPageClientProps {

    initialData: ClienteApiResponse;

    listParams: ListSearchParams;

    activos: boolean;

}



function ClientesTableInner({
    initialData,
    listParams,
    activos,
}: ClientesPageClientProps) {
    return (
        <ClienteTable
            initialData={initialData}
            initialListParams={listParams}
            activosInicial={activos}
        />
    );
}



export default function ClientesPageClient(props: ClientesPageClientProps) {

    return (
        <EncargadoPageShell>
            <Suspense

            fallback={

                <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />

            }

        >

            <ClientesTableInner {...props} />

        </Suspense>
        </EncargadoPageShell>
    );
}
