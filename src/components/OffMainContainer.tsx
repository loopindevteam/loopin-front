import Product from "./Product";
import ProductPromocionalSkeleton from "./skeletons/ProductPromocionalSkeleton";
import EmptyState from "@/components/ui/EmptyState";
import { promoSliderTrackClass, promoSlideClass } from "./promoSliderClasses";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { useTodosCodigosPromocionales } from "@/hooks/useTodosCodigosPromocionales";
import { codigoPromocionalListKey } from "@/lib/business/promotions/codigoPromocionalListKey";
import Link from "next/link";
import { Ticket } from "lucide-react";
import QueryErrorState from '@/components/ui/QueryErrorState';

interface OffMainContainerProps {
    /** Optional: when set, try branch-specific promos first. */
    neg_id?: number;
    suc_id?: number;
}

export default function OffMainContainer({ neg_id, suc_id }: OffMainContainerProps) {
    const hasBranch = typeof neg_id === "number" && typeof suc_id === "number";

    const {
        codigosPromocionales,
        loadingPromocionales,
        errorPromocionales,
        cargarCodigosPromocionales,
    } = useCodigoGenerado(
        null,
        "activos",
        hasBranch ? neg_id : null,
        hasBranch ? suc_id : null,
        hasBranch
    );

    const shouldLoadPublicos =
        !hasBranch || (!loadingPromocionales && codigosPromocionales.length === 0);

    const {
        codigosPromocionales: codigosPublicos,
        loading: loadingPublicos,
        error: errorPublicos,
        refetch: refetchPublicos,
    } = useTodosCodigosPromocionales(shouldLoadPublicos);

    const usandoFallbackPublicos = !hasBranch || shouldLoadPublicos;
    const codigosParaMostrar =
        hasBranch && !usandoFallbackPublicos ? codigosPromocionales : codigosPublicos;
    const isLoading =
        (hasBranch && loadingPromocionales) ||
        (usandoFallbackPublicos && loadingPublicos);
    const error =
        (hasBranch ? errorPromocionales : null) ||
        (usandoFallbackPublicos ? errorPublicos : null);

    if (isLoading) {
        return (
            <div className="w-full min-w-0">
                <div className={promoSliderTrackClass}>
                    {[0, 1, 2].map((i) => (
                        <div key={i} className={promoSlideClass}>
                            <ProductPromocionalSkeleton />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <QueryErrorState
                title="No pudimos cargar las ofertas"
                error={error}
                onRetry={() => {
                    if (hasBranch) void cargarCodigosPromocionales();
                    if (usandoFallbackPublicos) void refetchPublicos();
                }}
                className="w-full"
            />
        );
    }

    if (codigosParaMostrar.length === 0) {
        return (
            <div className="flex w-full flex-col items-center gap-3">
                <EmptyState icon={Ticket} message="No hay ofertas por ahora" />
                <Link
                    href="/promociones"
                    className="group inline-flex items-center gap-1 border-b border-[var(--lp-color-link)]/40 text-sm font-semibold text-[var(--lp-color-link)] transition-colors hover:border-[var(--lp-color-link-hover)] hover:text-[var(--lp-color-link-hover)]"
                >
                    Ver todas las promociones
                    <svg
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                    </svg>
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0">
            <div className={promoSliderTrackClass}>
                {codigosParaMostrar.map((codigoPromocional) => (
                    <div
                        key={codigoPromocionalListKey(codigoPromocional)}
                        className={promoSlideClass}
                    >
                        <Product variant="promocional" codigoPromocional={codigoPromocional} />
                    </div>
                ))}
            </div>
        </div>
    );
}
