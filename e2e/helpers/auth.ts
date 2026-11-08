import type { BrowserContext } from '@playwright/test';

type TestAuthRole = 'cliente' | 'encargado';

export function getE2EBaseURL(): string {
    const port = process.env.PLAYWRIGHT_PORT ?? '3001';
    return process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${port}`;
}

function base64UrlEncode(value: object): string {
    return Buffer.from(JSON.stringify(value))
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

/** JWT sintético válido para el proxy (solo chequea exp, no firma). */
export function createTestJwt(expiresInSeconds = 3600): string {
    const header = base64UrlEncode({ alg: 'HS256', typ: 'JWT' });
    const payload = base64UrlEncode({
        exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
        sub: 'e2e-test-user',
    });
    return `${header}.${payload}.e2e-signature`;
}

export function createExpiredTestJwt(): string {
    const header = base64UrlEncode({ alg: 'HS256', typ: 'JWT' });
    const payload = base64UrlEncode({
        exp: Math.floor(Date.now() / 1000) - 60,
        sub: 'e2e-expired-user',
    });
    return `${header}.${payload}.e2e-signature`;
}

export async function clearAuthCookies(context: BrowserContext): Promise<void> {
    await context.clearCookies();
}

type TestEncargadoSetup = 'none' | 'manager_only' | 'complete';

/**
 * Cookies de sesión como las deja el login real (`setSessionCookies`).
 * Un encargado va con `encargadoSetup: 'complete'` por defecto: sin eso el proxy lo
 * manda al wizard de registro.
 *
 * El navegador de test no tiene usuario de Firebase: al hidratar, `useAuthSessionSync`
 * recibe `null` en `onAuthStateChanged` y llama a `POST /api/auth/logout`, que borraría
 * estas cookies unos cientos de ms después de cargar. El stub de abajo hace que las
 * cookies sobrevivan; el cliente igual queda UNAUTHENTICATED porque no hay usuario de
 * Firebase (eso no redirige).
 */
export async function setAuthCookies(
    context: BrowserContext,
    role: TestAuthRole,
    options?: { expired?: boolean; encargadoSetup?: TestEncargadoSetup }
): Promise<void> {
    const baseURL = getE2EBaseURL();
    const token = options?.expired ? createExpiredTestJwt() : createTestJwt();
    const encargadoSetup =
        role === 'encargado' ? (options?.encargadoSetup ?? 'complete') : undefined;

    await context.clearCookies();
    await context.addCookies([
        {
            name: 'loopin_token',
            value: token,
            url: baseURL,
            httpOnly: true,
            sameSite: 'Lax',
        },
        {
            name: 'loopin_meta',
            value: JSON.stringify({ role, encargadoSetup }),
            url: baseURL,
            httpOnly: true,
            sameSite: 'Lax',
        },
    ]);
    await context.route('**/api/auth/logout', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ ok: true }),
        })
    );
}
