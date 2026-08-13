/**
 * Iniciales en mayúsculas (máx. 2).
 * Preferí `cli_nom` + `cli_ape` por separado para no depender de un string unido.
 */
export function getUserInitials(input: {
    nombre?: string | null;
    apellido?: string | null;
    nombreCompleto?: string | null;
    username?: string | null;
}): string {
    const nom = (input.nombre ?? '').trim();
    const ape = (input.apellido ?? '').trim();
    if (nom || ape) {
        const parts = [nom, ape].filter(Boolean);
        const initials = parts
            .map((p) => p.charAt(0).toUpperCase())
            .join('')
            .slice(0, 2);
        if (initials) return initials;
    }

    const full = (input.nombreCompleto ?? '').trim();
    if (full) {
        const fromWords = full
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => w.charAt(0).toUpperCase())
            .join('')
            .slice(0, 2);
        if (fromWords) return fromWords;
    }

    const user = (input.username ?? '').trim();
    if (!user) return '?';
    const letters = user.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ]/g, '');
    if (letters.length >= 2) return letters.slice(0, 2).toUpperCase();
    if (letters.length === 1) return letters.toUpperCase();
    return user.slice(0, 2).toUpperCase() || '?';
}

/** Etiqueta pública `#cli_id` (id de cliente en compras). Vacío si no hay id. */
export function formatClienteIdTag(cliId: string | number | null | undefined): string {
    if (cliId === null || cliId === undefined) return '';
    const id = String(cliId).trim();
    if (!id || id === 'undefined' || id === 'null' || id === '0') return '';
    const asNum = Number(id);
    if (Number.isFinite(asNum) && asNum <= 0) return '';
    return id.startsWith('#') ? id : `#${id}`;
}

/** @deprecated Usar `formatClienteIdTag`. */
export function formatUserIdTag(usuId: string | number | null | undefined): string {
    return formatClienteIdTag(usuId);
}
