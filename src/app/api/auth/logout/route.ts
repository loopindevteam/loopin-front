import { NextResponse } from 'next/server';
import { clearEncargadoSetupStatusCache } from '@/lib/auth/encargadoSetup';
import { clearSessionCookies } from '@/lib/server/auth/session-cookie';

export async function POST() {
    clearEncargadoSetupStatusCache();
    await clearSessionCookies();
    return NextResponse.json({ ok: true });
}
