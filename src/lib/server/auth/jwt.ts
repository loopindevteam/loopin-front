interface JwtPayload {
    exp?: number;
    email?: string;
    sub?: string;
}

/** Decode JWT payload (sin verificar firma — proxy rápido; API valida de verdad). */
export function decodeJwtPayload(token: string): JwtPayload | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
        const json =
            typeof atob !== 'undefined'
                ? atob(padded)
                : Buffer.from(padded, 'base64').toString('utf8');
        return JSON.parse(json) as JwtPayload;
    } catch {
        return null;
    }
}

export function getJwtEmail(token: string): string | undefined {
    return decodeJwtPayload(token)?.email;
}

export function isJwtExpired(token: string, skewSeconds = 30): boolean {
    const payload = decodeJwtPayload(token);
    if (!payload?.exp) return true;
    return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}
