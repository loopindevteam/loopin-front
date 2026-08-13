import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
    AUTH_META_COOKIE,
    AUTH_TOKEN_COOKIE,
    CLIENTE_PATH_PREFIXES,
    ENCARGADO_PATH_PREFIX,
    PUBLIC_PATH_PREFIXES,
    homePathForRole,
} from '@/lib/server/auth/constants';
import { isJwtExpired } from '@/lib/server/auth/jwt';
import { getInAppProvider } from '@/lib/inAppBrowser';
import type { AuthRole } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import {
    isFinishedAuthDestination,
    resolveEncargadoDestination,
} from '@/lib/auth/resolveAuthDestination';

const OPEN_IN_BROWSER_PATH = '/abrir-en-navegador';

function isPublicPath(pathname: string): boolean {
    if (pathname === '/') return true;
    return PUBLIC_PATH_PREFIXES.some(
        (p) => p !== '/' && (pathname === p || pathname.startsWith(`${p}/`))
    );
}

function isAuthEntryPath(pathname: string): boolean {
    return (
        pathname === '/login' ||
        pathname.startsWith('/register') ||
        pathname === '/forgot-password' ||
        pathname === '/auth'
    );
}

/** Wizard encargado: token sin rol en cookie (NEEDS_ONBOARDING) debe poder continuar. */
function isEncargadoRegisterPath(pathname: string): boolean {
    return (
        pathname === '/register/encargado' ||
        pathname.startsWith('/register/encargado/')
    );
}

function isClientePath(pathname: string): boolean {
    return CLIENTE_PATH_PREFIXES.some(
        (p) => pathname === p || pathname.startsWith(`${p}/`)
    );
}

function isEncargadoPath(pathname: string): boolean {
    return pathname === ENCARGADO_PATH_PREFIX || pathname.startsWith(`${ENCARGADO_PATH_PREFIX}/`);
}

function isManagerOnlyPath(pathname: string): boolean {
    return [
        '/res/plan',
        '/res/equipo',
        '/res/config',
    ].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isAdminPath(pathname: string): boolean {
    return pathname === '/admin' || pathname.startsWith('/admin/');
}

function parseSessionMeta(metaRaw: string | undefined): {
    role?: AuthRole;
    encargadoSetup?: EncargadoSetupStatus;
} {
    if (!metaRaw) return {};
    try {
        const meta = JSON.parse(metaRaw) as {
            role?: AuthRole;
            encargadoSetup?: EncargadoSetupStatus;
        };
        return meta;
    } catch {
        return {};
    }
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (
        pathname.startsWith('/api/') ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }

    const inAppProvider = getInAppProvider(
        request.headers.get('user-agent') ?? ''
    );

    // Real browser opened the escape URL (e.g. "Open in Safari") → go to destination, don't show interstitial.
    if (pathname.startsWith(OPEN_IN_BROWSER_PATH) && !inAppProvider) {
        const rawFrom = request.nextUrl.searchParams.get('from');
        const safeFrom =
            rawFrom?.startsWith('/') && !rawFrom.startsWith('//')
                ? rawFrom === '/'
                    ? '/register/encargado/step1'
                    : rawFrom
                : '/register/encargado/step1';
        return NextResponse.redirect(new URL(safeFrom, request.url));
    }

    if (inAppProvider && !pathname.startsWith(OPEN_IN_BROWSER_PATH)) {
        const escapeUrl = new URL(OPEN_IN_BROWSER_PATH, request.url);
        // Landing → registro encargado: ads de IG/TikTok apuntan a comercios, no a login cliente.
        const fromPath =
            pathname === '/'
                ? '/register/encargado/step1'
                : pathname + request.nextUrl.search;
        escapeUrl.searchParams.set('from', fromPath);
        escapeUrl.searchParams.set('provider', inAppProvider);
        return NextResponse.redirect(escapeUrl);
    }

    if (isPublicPath(pathname)) {
        if (isAuthEntryPath(pathname) && !isEncargadoRegisterPath(pathname)) {
            const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
            const metaRaw = request.cookies.get(AUTH_META_COOKIE)?.value;
            const { role, encargadoSetup } = parseSessionMeta(metaRaw);
            if (token && !isJwtExpired(token) && role) {
                const dest = homePathForRole(role, encargadoSetup);
                // No echar de /login a wizard (step2/step3); eso es post-login o /res.
                if (isFinishedAuthDestination(dest)) {
                    return NextResponse.redirect(new URL(dest, request.url));
                }
            }
        }
        return NextResponse.next();
    }

    const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
    const metaRaw = request.cookies.get(AUTH_META_COOKIE)?.value;
    const { role, encargadoSetup } = parseSessionMeta(metaRaw);

    const needsAuth = isClientePath(pathname) || isEncargadoPath(pathname) || isAdminPath(pathname);

    if (!needsAuth) {
        return NextResponse.next();
    }

    if (!token || isJwtExpired(token)) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    if (isAdminPath(pathname) && role !== 'admin') {
        return NextResponse.redirect(
            new URL(homePathForRole(role, encargadoSetup), request.url)
        );
    }

    if (
        isEncargadoPath(pathname) &&
        role !== 'encargado' &&
        role !== 'operativo'
    ) {
        return NextResponse.redirect(new URL('/home', request.url));
    }

    if (
        isEncargadoPath(pathname) &&
        !isEncargadoRegisterPath(pathname) &&
        role === 'encargado' &&
        encargadoSetup !== 'complete'
    ) {
        const registerPath = resolveEncargadoDestination(encargadoSetup ?? 'none');
        return NextResponse.redirect(new URL(registerPath, request.url));
    }

    if (isManagerOnlyPath(pathname) && role !== 'encargado') {
        return NextResponse.redirect(new URL('/res/dashboard', request.url));
    }

    if (
        isClientePath(pathname) &&
        (role === 'encargado' || role === 'operativo' || role === 'admin')
    ) {
        return NextResponse.redirect(
            new URL(homePathForRole(role, encargadoSetup), request.url)
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|logos|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)',
    ],
};
