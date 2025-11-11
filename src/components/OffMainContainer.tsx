import MainOff from "./MainOff";
import MainOffSkeleton from "./skeletons/MainOffSkeleton";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";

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

    if (loadingPromocionales) {
        return <MainOffSkeleton />;
    }

    if (errorPromocionales) {
        return (
            <div className="flex items-start justify-start w-full">
                <p className="text-red-500 text-start">Error al cargar códigos promocionales: {errorPromocionales}</p>
            </div>
        );
    }

    if (codigosPromocionales.length === 0) {
        return (
            <div className="flex items-start justify-start w-full pb-2 flex-col space-y-2">
                <p className="text-gray-500">No hay cupones promocionales disponibles</p>
                <a
                    href="/promociones"
                    className="text-[var(--violet-200)] hover:text-[var(--violet)] transition-colors border-b border-[var(--violet-100)] hover:border-[var(--violet)] font-semibold inline-flex items-center gap-1 group"
                >
                    Ver todas las promociones
                    <svg
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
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
        <div className="flex items-start justify-start w-full gap-4 overflow-x-auto pt-2 pb-2 snap-x snap-mandatory scrollbar-hide">
            {codigosPromocionales.map((codigoPromocional, index) => (
                <div 
                    key={`${codigoPromocional.cod_prom_publico}-${index}`} 
                    className="flex-shrink-0 w-full md:w-[500px] lg:w-[600px] snap-center"
                >
                    <MainOff codigoPromocional={codigoPromocional} />
                </div>
            ))}
        </div>
    );
}