/** Tiempos de cache para React Query (ms) */

const MINUTE = 60 * 1000;

/** Provincias, localidades — casi no cambian */
export const STALE_STATIC = 30 * MINUTE;

/** Catálogo: productos, categorías, sucursales, tipos */
export const STALE_CATALOG = 15 * MINUTE;

/** Listas operativas por defecto (clientes, cupones encargado, etc.) */
export const STALE_DEFAULT = 5 * MINUTE;

/** Historial de tarjeta / movimientos recientes */
export const STALE_HISTORIAL = 2 * MINUTE;

/** Métricas de dashboard por rango de fechas */
export const STALE_DASHBOARD_DATES = 2 * MINUTE;

/** Retención en memoria tras dejar de usarse una query */
const GC_DEFAULT = 10 * MINUTE;

export const GC_STATIC = 60 * MINUTE;

/** Historial y datos de corta vida en memoria */
export const GC_HISTORIAL = 5 * MINUTE;

export const defaultQueryOptions = {
    staleTime: STALE_DEFAULT,
    gcTime: GC_DEFAULT,
    retry: 2,
    refetchOnWindowFocus: false as const,
    refetchOnMount: false as const,
};

export const defaultMutationOptions = {
    retry: 1,
};

/** staleTime acoplado al intervalo de polling cuando autoRefresh está activo */
export function liveStaleTime(autoRefresh: boolean, refreshIntervalMs: number): number {
    return autoRefresh ? refreshIntervalMs : STALE_DEFAULT;
}
