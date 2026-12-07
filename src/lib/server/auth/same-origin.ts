import { NextRequest, NextResponse } from 'next/server';

/**
 * Rechaza POST de sesión que no vengan del propio sitio.
 * Sec-Fetch-Site lo fija el navegador y no se puede falsificar desde JS.
 * Si no viene, se exige Origin igual al origen de esta request.
 */
export function rejectCrossSite(request: NextRequest): NextResponse | null {
    const fetchSite = request.headers.get('sec-fetch-site');
    if (fetchSite) {
        if (fetchSite === 'same-origin') return null;
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const origin = request.headers.get('origin');
    if (origin && origin === request.nextUrl.origin) return null;

    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
}
