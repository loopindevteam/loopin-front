/**
 * Login al que vuelve el usuario tras verificar el email en /auth (la action URL
 * de Firebase en prod). Firebase pasa la URL de retorno del mail en `continueUrl`:
 * se respeta solo si es el login del mismo origen, con su query
 * (`?flow=encargado` mantiene el registro de negocio).
 */
export function resolveVerifyEmailLoginPath(
    continueUrl: string | null,
    origin: string
): string {
    if (!continueUrl) return '/login';
    try {
        const url = new URL(continueUrl, origin);
        if (url.origin !== origin || url.pathname !== '/login') return '/login';
        return `${url.pathname}${url.search}`;
    } catch {
        return '/login';
    }
}
