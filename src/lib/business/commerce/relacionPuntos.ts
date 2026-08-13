/**
 * Backend stores `suc_relacion_puntos` as puntos por peso:
 * puntos_otorgados = monto * relacion
 *
 * UI shows the inverse: "$X = Y puntos" (typically Y = 1 → "$1000 = 1 punto").
 */

export function relacionToPesosPorPunto(relacion: number): number {
    if (!(relacion > 0) || !Number.isFinite(relacion)) return 0;
    return 1 / relacion;
}

export function pesosYPuntosToRelacion(pesos: number, puntos: number): number {
    if (!(pesos > 0) || !(puntos > 0) || !Number.isFinite(pesos) || !Number.isFinite(puntos)) {
        return 0;
    }
    return puntos / pesos;
}

/** Canonical UI pair: pesos for 1 punto (avoids noisy floats like 999.999...). */
export function relacionToUiPair(relacion: number): { pesos: number; puntos: number } {
    const pesos = relacionToPesosPorPunto(relacion);
    if (!(pesos > 0)) return { pesos: 0, puntos: 1 };
    const rounded =
        pesos >= 1
            ? Math.round(pesos * 100) / 100
            : Math.round(pesos * 1_000_000) / 1_000_000;
    return { pesos: rounded, puntos: 1 };
}

export function formatRelacionPuntosLabel(
    relacion: number,
    locale = 'es-AR'
): string {
    const { pesos, puntos } = relacionToUiPair(relacion);
    if (!(pesos > 0)) return '—';
    const pesosLabel = pesos.toLocaleString(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: pesos >= 1 ? 2 : 6,
    });
    const puntosLabel = puntos.toLocaleString(locale);
    return `$${pesosLabel} = ${puntosLabel} ${puntos === 1 ? 'punto' : 'puntos'}`;
}
