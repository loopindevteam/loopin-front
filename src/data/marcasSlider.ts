import { useMemo } from "react";
import type { Sucursal } from "@/types/sucursal";

/** Build a stable logo rail (duplicate for CSS marquee loop). */
function getSucursalesParaSlider(sucursales: Sucursal[] = []) {
    if (!sucursales || sucursales.length === 0) {
        return [];
    }

    const sucursalesConFoto = sucursales.filter((sucursal) => sucursal.suc_url_foto);

    if (sucursalesConFoto.length === 0) {
        return [];
    }

    if (sucursalesConFoto.length < 3) {
        return [...sucursalesConFoto, ...sucursalesConFoto, ...sucursalesConFoto];
    }

    const sucursalesLimitadas = sucursalesConFoto.slice(0, 12);
    return [...sucursalesLimitadas, ...sucursalesLimitadas];
}

/**
 * Stable slider list — no periodic shuffle.
 * Logo URLs come from React Query (`sucursales`, STALE_CATALOG) so revisiting
 * home reuses cached data instead of looking like a fresh network load.
 */
export const useSucursalesSlider = (sucursales: Sucursal[] = []) => {
    return useMemo(
        () => (sucursales.length > 0 ? getSucursalesParaSlider(sucursales) : []),
        [sucursales]
    );
};
