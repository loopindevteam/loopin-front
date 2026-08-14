const BLOCKED_PREFIXES = [
    '/login',
    '/register',
    '/auth',
    '/abrir-en-navegador',
    '/pagos',
];

/** Ruta interna segura para volver tras login (p. ej. ?from=/res/dashboard). */
export function sanitizeAuthReturnPath(path: string | null | undefined): string | null {
    if (!path || !path.startsWith('/') || path.startsWith('//')) {
        return null;
    }

    if (BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
        return null;
    }

    return path;
}
