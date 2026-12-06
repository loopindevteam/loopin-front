import { isFullyMarked, type ServerFieldMap } from '@/lib/forms/applyServerErrors';

/**
 * Campos que el back puede rechazar en cada formulario de cupón, con el campo
 * del formulario que los muestra. Los usan el modal (para marcarlos) y el flujo
 * que hace la request (para no repetir el motivo en un toast).
 */

/** Alta de promoción: fecha, usos y T&C propios del formulario. */
export const PROMOCION_ALTA_SERVER_FIELDS = {
    cod_prom_fecha_expiracion: 'cod_prom_fecha_expiracion',
    cod_prom_uso_max: 'cod_prom_uso_max',
    cod_prom_tyc: 'cod_prom_tyc',
} as const;

/**
 * Nombre, descripción y código de la promoción salen del beneficio elegido:
 * su error va en el bloque del beneficio (alta y edición).
 */
export const PROMOCION_BENEFICIO_SERVER_FIELDS = {
    cod_prom_nom: 'beneficio',
    cod_prom_desc: 'beneficio',
    cod_prom_publico: 'beneficio',
} as const;

/** Edición de una promoción común. */
export const PROMOCION_EDICION_SERVER_FIELDS = {
    cod_prom_cant_def: 'cod_prom_cant_def',
    cod_prom_fecha_expiracion: 'cod_prom_fecha_expiracion',
    cod_prom_tyc: 'cod_prom_tyc',
} as const;

/** Recarga de una promoción o de un cupón de puntos. */
export const RECARGA_SERVER_FIELDS = {
    usos_a_agregar: 'usos_a_agregar',
    fecha_expiracion: 'fecha_expiracion',
} as const;

/** Alta de un cupón de puntos. */
export const PUNTOS_ALTA_SERVER_FIELDS = {
    cod_pun_publico: 'cod_pun_publico',
    cod_pun_cant: 'cod_pun_cant',
    cod_pun_uso_max: 'cod_pun_uso_max',
    cod_pun_fecha_expiracion: 'cod_pun_fecha_expiracion',
} as const;

/** Alta y renovación del cupón de cumpleaños (mismos campos). */
export const CUMPLEANOS_SERVER_FIELDS = {
    cod_prom_publico: 'cod_prom_publico',
    cod_prom_nom: 'cod_prom_nom',
    cod_prom_desc: 'cod_prom_desc',
    cod_prom_uso_max: 'cod_prom_uso_max',
    cod_prom_tyc: 'cod_prom_tyc',
} as const;

/**
 * `true` si el modal marca todos los campos que rechazó el back (entre todos
 * sus mapas): el flujo no muestra el toast.
 */
export function marksFormField(error: unknown, ...fieldMaps: ServerFieldMap[]): boolean {
    return isFullyMarked(error, Object.assign({}, ...fieldMaps));
}
