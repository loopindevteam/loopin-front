// utils/formatters.ts

/**
 * Formatea una fecha completa
 */
export const formatFullDate = (date: Date): string => {
    return date.toLocaleDateString('es-AR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};
