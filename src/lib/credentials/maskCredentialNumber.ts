/** Masks a credential number like mobile `maskCredentialNumber`. */
export function maskCredentialNumber(value: string): string {
    const trimmed = value.trim();
    if (trimmed.length <= 4) return trimmed || "Sin número";
    return `•••• ${trimmed.slice(-4)}`;
}

export function formatCredentialIssuedAt(value: string): string | null {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}
