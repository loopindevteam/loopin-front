"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import type { ListSearchParams } from "@/lib/server/page/parseListSearchParams";
import type { ComprasHistorialResponse } from "@/types/venta";
import type { ComprasHistorialApiResponse } from "@/lib/server/queries/ventas";
import { RouteChunkFallback } from "@/components/ui/RouteChunkFallback";
import EncargadoPageShell from "@/components/layouts/encargado/EncargadoPageShell";

const VentaTable = dynamic(
    () =>
        import("@/components/modules/VentaTable").then((m) => ({
            default: m.VentaTable,
        })),
    {
        loading: () => (
            <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
        ),
    }
);

interface VentasPageClientProps {
    initialApiPage: ComprasHistorialApiResponse;
    initialHistorial: ComprasHistorialResponse;
    listParams: ListSearchParams;
}

function VentasTableInner({
    initialApiPage,
    initialHistorial,
    listParams,
}: VentasPageClientProps) {
    return (
        <VentaTable
            initialApiPage={initialApiPage}
            initialHistorial={initialHistorial}
            initialListParams={listParams}
        />
    );
}

export default function VentasPageClient(props: VentasPageClientProps) {
    return (
        <EncargadoPageShell>
            <Suspense
            fallback={
                <RouteChunkFallback className="min-h-[50vh] w-full animate-pulse bg-gray-100" />
            }
        >
            <VentasTableInner {...props} />
            </Suspense>
        </EncargadoPageShell>
    );
}
