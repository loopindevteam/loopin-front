/**
 * Topes que valida el back (largo de las columnas y rangos de los schemas en
 * `Loopin/src/app/modules/*\/schemas.py` y `Loopin/src/utils/validators.py`).
 * Si cambia uno de los dos lados, cambiar el otro.
 */
export const LIMITS = {
    /** cli_nom, cli_ape, es_nom, es_ape. */
    personName: 50,
    email: 100,
    /** max_length de UsuarioNegocioInsert.usu_password (no es una columna: la guarda Firebase). */
    password: 128,
    businessName: 100,
    branchName: 100,
    branchAddress: 200,
    /** Celular o teléfono como lo escribe la persona, antes de normalizarlo. */
    phoneInput: 30,
    productName: 100,
    productTerms: 500,
    promoDescription: 50,
    promoTerms: 1024,
    /** sucursal.suc_relacion_puntos es DECIMAL(13,5). */
    pointsRatioMax: 99_999_999,
} as const;

/** "El nombre puede tener hasta 50 caracteres". */
export function maxLengthMessage(label: string, max: number): string {
    return `${label} puede tener hasta ${max.toLocaleString('es-AR')} caracteres`;
}
