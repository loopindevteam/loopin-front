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

export async function setAuthCookies(
    context: BrowserContext,
    role: TestAuthRole,
    options?: { expired?: boolean }
): Promise<void> {
    const baseURL = getE2EBaseURL();
    const token = options?.expired ? createExpiredTestJwt() : createTestJwt();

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
            value: JSON.stringify({ role }),
            url: baseURL,
            httpOnly: true,
            sameSite: 'Lax',
        },
    ]);
}
