export type DocumentType = 'dni' | 'cuit';

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
    dni: 'DNI',
    cuit: 'CUIT',
};

const CUIT_PREFIXES = new Set(['20', '23', '24', '27', '30', '33', '34']);
const CUIT_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function onlyDigits(value: string): string {
    return value.replace(/\D/g, '');
}

export function isValidDni(value: string): boolean {
    return /^\d{7,8}$/.test(value) && Number(value) > 0;
}

export function isValidCuit(value: string): boolean {
    if (!/^\d{11}$/.test(value)) return false;
    if (!CUIT_PREFIXES.has(value.slice(0, 2))) return false;

    const sum = CUIT_WEIGHTS.reduce(
        (acc, weight, index) => acc + weight * Number(value[index]),
        0
    );
    const remainder = 11 - (sum % 11);
    const expected = remainder === 11 ? 0 : remainder;
    return expected !== 10 && expected === Number(value[10]);
}

/** Devuelve el mensaje de error, o null si el documento es válido para el tipo. */
export function getDocumentError(type: DocumentType, value: string): string | null {
    const digits = value.trim();
    if (!digits) return `Ingresá tu ${DOCUMENT_TYPE_LABEL[type]}`;
    if (!/^\d+$/.test(digits)) return 'Ingresá solo números, sin puntos ni guiones';
    if (type === 'dni') {
        return isValidDni(digits) ? null : 'El DNI debe tener 7 u 8 dígitos';
    }
    if (digits.length !== 11) return 'El CUIT debe tener 11 dígitos';
    return isValidCuit(digits) ? null : 'El CUIT no es válido';
}
