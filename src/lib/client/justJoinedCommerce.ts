const STORAGE_KEY = 'loopin:justJoinedCommerce';
const TTL_MS = 15000;

type JustJoinedCommercePayload = {
    sucNom: string;
    /** Present when joining from a product (home Sumarme); absent for explorar "+". */
    proId?: number | null;
    ts: number;
};

/** Stash right before navigating to the commerce page after joining. */
export function setJustJoinedCommerce(payload: {
    sucNom: string;
    proId?: number | null;
}) {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...payload, ts: Date.now() }));
    } catch {
        // sessionStorage puede no estar disponible (modo privado, etc.) — no bloqueante.
    }
}

/**
 * Lee y borra en el mismo paso — a diferencia de un query param "limpiado"
 * con un router.replace, esto es idempotente sin importar cuántas veces
 * corra el efecto que lo consume (Strict Mode, remounts, etc.).
 */
export function consumeJustJoinedCommerce(): JustJoinedCommercePayload | null {
    let raw: string | null = null;
    try {
        raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        return null;
    }
    if (!raw) return null;

    try {
        const payload = JSON.parse(raw) as JustJoinedCommercePayload;
        if (Date.now() - payload.ts > TTL_MS) return null;
        return payload;
    } catch {
        return null;
    }
}
