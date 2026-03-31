import Product from "./Product";
import ProductPromocionalSkeleton from "./skeletons/ProductPromocionalSkeleton";
import { promoSliderTrackClass, promoSlideClass } from "./promoSliderClasses";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { useTodosCodigosPromocionales } from "@/hooks/useTodosCodigosPromocionales";

interface OffMainContainerProps {
    neg_id: number;
    suc_id: number;
}

export default function OffMainContainer({ neg_id, suc_id }: OffMainContainerProps) {
    const {
        codigosPromocionales,
        loadingPromocionales,
        errorPromocionales,
    } = useCodigoGenerado(
        null,
        'activos',
        neg_id,
        suc_id,
        true
    );

    const shouldLoadPublicos = !loadingPromocionales && codigosPromocionales.length === 0;
    const {
        codigosPromocionales: codigosPublicos,
        loading: loadingPublicos,
        error: errorPublicos,
    } = useTodosCodigosPromocionales(shouldLoadPublicos);

    const usandoFallbackPublicos = shouldLoadPublicos;
    const codigosParaMostrar = usandoFallbackPublicos ? codigosPublicos : codigosPromocionales;
    const isLoading = loadingPromocionales || (usandoFallbackPublicos && loadingPublicos);
    const error = errorPromocionales || (usandoFallbackPublicos ? errorPublicos : null);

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
            <div className="flex items-start justify-start w-full">
                <p className="text-start text-sm text-red-500">Error al cargar códigos promocionales: {error}</p>
            </div>
        );
    }

    if (codigosParaMostrar.length === 0) {
        return (
            <div className="flex w-full flex-col items-start justify-start space-y-1.5 pb-2">
                <p className="text-sm text-gray-500">No hay cupones promocionales disponibles</p>
                <a
                    href="/promociones"
                    className="inline-flex items-center gap-1 border-b border-[var(--violet-100)] text-sm font-semibold text-[var(--violet-200)] transition-colors hover:border-[var(--violet)] hover:text-[var(--violet)] group"
                >
                    Ver todas las promociones
                    <svg
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                </a>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 space-y-2">
            {usandoFallbackPublicos && (
                <p className="text-sm text-gray-600">
                    No encontramos ofertas para este comercio. Estas podrian ser para vos.
                </p>
            )}
            <div className={promoSliderTrackClass}>
                {codigosParaMostrar.map((codigoPromocional, index) => (
                    <div
                        key={`${codigoPromocional.cod_prom_publico}-${index}`}
                        className={promoSlideClass}
                    >
                        <Product variant="promocional" codigoPromocional={codigoPromocional} />
                    </div>
                ))}
            </div>
        </div>
    );
}