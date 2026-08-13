/**
 * Base URL for server → API calls.
 *
 * Prefer `API_BASE_URL` (Railway / origin directo) over `NEXT_PUBLIC_API_BASE_URL`
 * so Vercel route handlers and server actions can bypass Cloudflare on the public API host.
 */
export function getServerApiBaseUrl(): string {
    const serverOnly = process.env.API_BASE_URL?.trim();
    if (serverOnly) return serverOnly.replace(/\/$/, '');

    const publicBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
    return publicBase ? publicBase.replace(/\/$/, '') : '';
}
