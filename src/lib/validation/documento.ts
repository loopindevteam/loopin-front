/** Documento del encargado de un comercio: CUIL (persona) o CUIT (persona o empresa). */
export type DocumentType = 'cuil' | 'cuit';

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
    cuil: 'CUIL',
    cuit: 'CUIT',
};

/** El CUIL solo se emite a personas; el CUIT también a empresas (30, 33, 34). */
const CUIL_PREFIXES = new Set(['20', '23', '24', '27']);
const CUIT_PREFIXES = new Set(['20', '23', '24', '27', '30', '33', '34']);
const CHECK_DIGIT_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function onlyDigits(value: string): string {
    return value.replace(/\D/g, '');
}

/** CUIL y CUIT comparten formato (11 dígitos) y dígito verificador; cambian los prefijos. */
function isValidTaxId(value: string, prefixes: Set<string>): boolean {
    if (!/^\d{11}$/.test(value)) return false;
    if (!prefixes.has(value.slice(0, 2))) return false;

    const sum = CHECK_DIGIT_WEIGHTS.reduce(
        (acc, weight, index) => acc + weight * Number(value[index]),
        0
    );
    const remainder = 11 - (sum % 11);
    const expected = remainder === 11 ? 0 : remainder;
    return expected !== 10 && expected === Number(value[10]);
}

export function isValidCuil(value: string): boolean {
    return isValidTaxId(value, CUIL_PREFIXES);
}

export function isValidCuit(value: string): boolean {
    return isValidTaxId(value, CUIT_PREFIXES);
}

export const DNI_REQUIRED_MESSAGE = 'Ingresá tu DNI';
export const DNI_INVALID_MESSAGE = 'Ingresá el DNI con 7 u 8 números, sin puntos';

/** DNI del cliente: 7 u 8 dígitos. Misma regla que `validate_dni` del back. */
export function getDniError(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return DNI_REQUIRED_MESSAGE;
    return /^\d{7,8}$/.test(trimmed) ? null : DNI_INVALID_MESSAGE;
}

/** Devuelve el mensaje de error, o null si el documento es válido para el tipo. */
export function getDocumentError(type: DocumentType, value: string): string | null {
    const label = DOCUMENT_TYPE_LABEL[type];
    const digits = value.trim();
    if (!digits) return `Ingresá tu ${label}`;
    if (!/^\d+$/.test(digits)) return 'Ingresá solo números, sin puntos ni guiones';
    if (digits.length !== 11) return `El ${label} debe tener 11 dígitos`;
    const valid = type === 'cuil' ? isValidCuil(digits) : isValidCuit(digits);
    return valid ? null : `El ${label} no es válido`;
}
