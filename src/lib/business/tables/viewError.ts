import type { TipoHistorialCanje } from '@/types/domain/canje';
import type { TipoCuponView } from '@/types/domain/codigos';

/**
 * Error que muestra una tabla con varias vistas: solo el de las queries de la
 * vista activa, que son las que recarga su "Reintentar". Un error de otra
 * vista no tapa la tabla ni sobrevive a una recarga exitosa.
 */
export function cuponViewError(
    tipoVista: TipoCuponView,
    errors: { promocionales?: string | null; puntos?: string | null }
): string | null {
    if (tipoVista === 'promocional') return errors.promocionales || null;
    if (tipoVista === 'puntos') return errors.puntos || null;
    return errors.promocionales || errors.puntos || null;
}

/** Igual que `cuponViewError` para los canjes: una query por vista. */
export function canjeViewError(
    tipoVista: TipoHistorialCanje,
    errors: Partial<Record<TipoHistorialCanje, string | null | undefined>>
): string | null {
    return errors[tipoVista] || null;
}
