const DATE_FORMATTERS: Record<string, Intl.DateTimeFormat> = {
    'es-AR': new Intl.DateTimeFormat('es-AR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }),
    'es-ES': new Intl.DateTimeFormat('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }),
};

const DATETIME_FORMATTERS: Record<string, Intl.DateTimeFormat> = {
    'es-AR': new Intl.DateTimeFormat('es-AR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }),
    'es-ES': new Intl.DateTimeFormat('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }),
};

export const formatDate = (dateString: string, locale: string = 'es-AR'): string => {
    try {
        const date = new Date(dateString);
        return (DATE_FORMATTERS[locale] ?? DATE_FORMATTERS['es-AR']).format(date);
    } catch {
        return dateString;
    }
};

export const formatDateTime = (dateString: string, locale: string = 'es-AR'): string => {
    try {
        const date = new Date(dateString);
        return (DATETIME_FORMATTERS[locale] ?? DATETIME_FORMATTERS['es-AR']).format(date);
    } catch {
        return dateString;
    }
};

/**
 * Formatea una fecha corta (solo fecha, sin hora)
 * @param dateString - Fecha en formato string
 * @param locale - Locale para formateo (por defecto 'es-AR')
 * @returns Fecha formateada como DD/MM/YY
 */
export const formatDateShort = (dateString: string, locale: string = 'es-AR'): string => {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        });
    } catch {
        return dateString;
    }
};

/**
 * Formatea solo la hora de una fecha
 * @param dateString - Fecha en formato string
 * @param locale - Locale para formateo (por defecto 'es-AR')
 * @returns Hora formateada como HH:MM
 */
export const formatTime = (dateString: string, locale: string = 'es-AR'): string => {
    try {
        const date = new Date(dateString);
        return date.toLocaleTimeString(locale, {
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return '';
    }
};

/**
 * Determina si una transacción es suma o resta de puntos basándose en los saldos
 * @param saldoAnterior - Saldo anterior de la tarjeta
 * @param saldoNuevo - Saldo nuevo de la tarjeta
 * @returns 'suma' si el saldo nuevo es mayor, 'resta' si es menor, 'neutro' si son iguales
 */
export const getTipoTransaccion = (saldoAnterior: number, saldoNuevo: number): 'suma' | 'resta' | 'neutro' => {
    if (saldoNuevo > saldoAnterior) {
        return 'suma';
    } else if (saldoNuevo < saldoAnterior) {
        return 'resta';
    }
    return 'neutro';
};

export const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }

    return age;
};

export const cn = (...classes: (string | undefined | null | boolean)[]): string => {
    return classes.filter(Boolean).join(' ');
};

/**
 * Enmascara un DNI mostrando solo los últimos dígitos.
 * Si el backend solo manda los últimos 3 (u otros), completa el resto con `*`.
 * @example maskDNI("12345678") => "*****678"
 * @example maskDNI("678") => "*****678"
 * @example maskDNI("*****678") => "*****678"
 */
export const maskDNI = (
    dni: string | number | null | undefined,
    visibleDigits: number = 3,
    totalLength: number = 8
): string => {
    const raw = dni == null ? '' : String(dni).trim();
    if (!raw) return '';

    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) return raw;

    const visiblePart = digitsOnly.slice(-Math.min(visibleDigits, digitsOnly.length));
    const starCount = Math.max(totalLength - visiblePart.length, 0);

    return `${'*'.repeat(starCount)}${visiblePart}`;
};

/**
 * Calcula puntos a otorgar según fórmula del backend:
 * resultado_exacto = monto * relacion_puntos
 * puntos_otorgados = redondeo hacia arriba a 2 decimales (ROUND_CEILING)
 * Reutilizable en formulario de venta y donde se necesite el mismo criterio.
 */
export const calcularPuntosOtorgados = (monto: number, relacionPuntos: number): number => {
    const resultadoExacto = monto * relacionPuntos;
    return Math.ceil(resultadoExacto * 100) / 100;
};

/** Formatea puntos con hasta 2 decimales (es-AR). Maneja null/undefined. */
export const formatPuntos = (puntos: number | null | undefined): string => {
    if (puntos == null || Number.isNaN(puntos)) return '0,00';
    return puntos.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/**
 * Puntos con separador de miles es-AR, sin forzar decimales — para saldos/conteos que ya son
 * enteros (a diferencia de `formatPuntos`, que siempre muestra 2 decimales).
 */
export const formatPuntosEnteros = (puntos: number | null | undefined): string => {
    if (puntos == null || Number.isNaN(puntos)) return '0';
    return puntos.toLocaleString('es-AR');
};