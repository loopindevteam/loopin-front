/** Fecha de suscripción en formato largo (`22 de noviembre de 2026`), o null si no es válida. */
export function formatSubscriptionDate(value: string | null | undefined): string | null {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}
