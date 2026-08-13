"use client";

import { Suspense, useMemo } from "react";
import dynamic from "next/dynamic";
import type { ListSearchParams } from "@/lib/server/page/parseListSearchParams";
import type {
    CanjeUnificado,
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    TipoHistorialCanje,
} from "@/types/canje";
import { InitialDataProvider } from "@/lib/client/InitialDataContext";
import { RouteChunkFallback } from "@/components/ui/RouteChunkFallback";
import EncargadoPageShell from "@/components/layouts/encargado/EncargadoPageShell";

const CanjeTable = dynamic(
    () =>
        import("@/components/modules/CanjeTable").then((m) => ({
            default: m.CanjeTable,
        })),
    {
        loading: () => (
            <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
        ),
    }
);

export interface CanjesTableSlice {
    data: CanjeUnificado[];
    paginacion: {
        limite: number;
        hay_mas: boolean;
        siguiente_cursor: number | null;
        total: number;
        count: number;
    };
}

interface CanjesInitialData {
    canjesEncargado: HistorialCanjeEncargado[];
    canjesPromocion: HistorialCanjePromocion[];
    canjesPuntos: HistorialCanjePuntos[];
    vista: TipoHistorialCanje;
    productCatByName: Record<string, number>;
    initialSlice: CanjesTableSlice;
}

interface CanjesPageClientProps {
    initialData: CanjesInitialData;
    listParams: ListSearchParams;
    initialVista: TipoHistorialCanje;
}

function CanjesTableInner({
    initialData,
    listParams,
    initialVista,
}: CanjesPageClientProps) {
    return (
        <CanjeTable
            initialPageSize={listParams.limite}
            initialListParams={listParams}
            initialVista={initialVista}
            initialCanjesEncargado={initialData.canjesEncargado}
            initialCanjesPromocion={initialData.canjesPromocion}
            initialCanjesPuntos={initialData.canjesPuntos}
            productCatByName={initialData.productCatByName}
            initialSlice={initialData.initialSlice}
        />
    );
}

export default function CanjesPageClient(props: CanjesPageClientProps) {
    const { initialData, ...rest } = props;

    const initialDataValue = useMemo(
        () => ({
            canjesEncargado: initialData.canjesEncargado,
            canjesPromocion: initialData.canjesPromocion,
            canjesPuntos: initialData.canjesPuntos,
        }),
        [initialData.canjesEncargado, initialData.canjesPromocion, initialData.canjesPuntos]
    );

    return (
        <InitialDataProvider value={initialDataValue}>
            <EncargadoPageShell>
                <Suspense
                fallback={
                    <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
                }
            >
                <CanjesTableInner initialData={initialData} {...rest} />
                </Suspense>
            </EncargadoPageShell>
        </InitialDataProvider>
    );
}
