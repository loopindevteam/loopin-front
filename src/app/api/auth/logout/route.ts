import { NextRequest, NextResponse } from 'next/server';
import { clearEncargadoSetupStatusCache } from '@/lib/auth/encargadoSetup';
import { rejectCrossSite } from '@/lib/server/auth/same-origin';
import { clearSessionCookies } from '@/lib/server/auth/session-cookie';

export async function POST(request: NextRequest) {
    const forbidden = rejectCrossSite(request);
    if (forbidden) return forbidden;

    clearEncargadoSetupStatusCache();
    await clearSessionCookies();
    return NextResponse.json({ ok: true });
}
