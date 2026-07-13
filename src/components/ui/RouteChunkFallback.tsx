type RouteChunkFallbackProps = {

    className?: string;

    label?: string;

};



/** Placeholder genérico mientras carga un chunk con `next/dynamic` */

export function RouteChunkFallback({

    className = "min-h-[40vh] w-full animate-pulse rounded-lg bg-gray-100",

    label = "Cargando…",

}: RouteChunkFallbackProps) {

    return (

        <p

            className={className}

            aria-busy="true"

            aria-live="polite"

        >

            {label}

        </p>

    );

}

