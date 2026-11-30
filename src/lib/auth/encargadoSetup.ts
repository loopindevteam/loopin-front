import { getApiErrorCode, isApiHttpError } from '@/types/api-error';
import { apiFetchSignal } from '@/lib/api/fetchTimeout';

export type EncargadoSetupStatus = 'none' | 'manager_only' | 'complete';

export const ENCARGADO_REGISTER_STEP2 = '/register/encargado/step2';
export const ENCARGADO_REGISTER_STEP3 = '/register/encargado/step3';

async function fetchRoleValidation(
    apiBase: string,
    token: string,
    endpoint: string
): Promise<boolean> {
    try {
        const response = await fetch(`${apiBase}${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
            signal: apiFetchSignal(),
        });
        if (!response.ok) return false;
        const data = await response.json();
        return data === true;
    } catch {
        return false;
    }
}

function hasValidSucId(value: unknown): boolean {
    if (typeof value === 'number' && value > 0) return true;
    if (typeof value === 'string' && /^\d+$/.test(value) && Number(value) > 0) {
        return true;
    }
    return false;
}

function isPopulatedSucursal(sucursal: unknown): boolean {
    if (!sucursal || typeof sucursal !== 'object') return false;
    const record = sucursal as Record<string, unknown>;
    if (hasValidSucId(record.suc_id)) return true;
    return typeof record.suc_nom === 'string' && record.suc_nom.trim().length > 0;
}

async function authGet(apiBase: string, token: string, endpoint: string): Promise<Response> {
    return fetch(`${apiBase}${endpoint}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
        signal: apiFetchSignal(),
    });
}

async function fetchHasSucursal(apiBase: string, token: string): Promise<boolean> {
    try {
        const sucursalResponse = await authGet(apiBase, token, '/encargado_sucursal/sucursal');
        if (sucursalResponse.ok) {
            const data = (await sucursalResponse.json()) as {
                sucursal?: Record<string, unknown>;
            };
            if (isPopulatedSucursal(data?.sucursal)) {
                return true;
            }
        }

        const encargadoResponse = await authGet(apiBase, token, '/encargado_sucursal');
        if (!encargadoResponse.ok) return false;

        const data = (await encargadoResponse.json()) as {
            encargado?: { suc_id?: number };
        };
        return hasValidSucId(data?.encargado?.suc_id);
    } catch {
        return false;
    }
}

export function resolveApiBaseUrl(apiBase?: string): string {
    if (apiBase) return apiBase;
    // Server: prefer origin directo (bypass Cloudflare). Client: public URL only.
    if (typeof window === 'undefined') {
        const serverOnly = process.env.API_BASE_URL?.trim();
        if (serverOnly) return serverOnly.replace(/\/$/, '');
    }
    return (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');
}

let setupStatusCache: {
    token: string;
    status: EncargadoSetupStatus;
    cachedAt: number;
} | null = null;

const SETUP_STATUS_CACHE_MS = 30_000;

/**
 * Encargado dado de alta (step 2) pero sin negocio/sucursal (step 3 pendiente).
 * Con `roleVerified` el caller ya validó el rol encargado contra el back y se
 * saltea esa consulta.
 */
export async function getEncargadoSetupStatus(
    token: string,
    apiBase?: string,
    options: { roleVerified?: boolean } = {}
): Promise<EncargadoSetupStatus> {
    if (
        setupStatusCache &&
        setupStatusCache.token === token &&
        Date.now() - setupStatusCache.cachedAt < SETUP_STATUS_CACHE_MS
    ) {
        return setupStatusCache.status;
    }

    const base = resolveApiBaseUrl(apiBase);

    const isEncargado =
        options.roleVerified ||
        (await fetchRoleValidation(base, token, '/usuarios/validate_encargado'));
    if (!isEncargado) {
        setupStatusCache = { token, status: 'none', cachedAt: Date.now() };
        return 'none';
    }

    const hasSucursal = await fetchHasSucursal(base, token);
    const status: EncargadoSetupStatus = hasSucursal ? 'complete' : 'manager_only';
    setupStatusCache = { token, status, cachedAt: Date.now() };
    return status;
}

export function isEncargadoBusinessAlreadyExistsError(error: unknown): boolean {
    const code = getApiErrorCode(error);
    if (code && code !== 'BAD_REQUEST') return code === 'BUSINESS_ALREADY_EXISTS';
    // Back sin código propio para este caso: se reconoce por el texto (Fase 8).
    const message = extractErrorMessage(error).toLowerCase();
    return (
        message.includes('ya tiene un negocio') ||
        message.includes('negocio asignado') ||
        message.includes('negocio existente')
    );
}

function extractErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    if (error && typeof error === 'object' && 'message' in error) {
        const record = error as { message?: unknown };
        if (typeof record.message === 'string') return record.message;
    }
    return '';
}

/** Dashboard 404 cuando el encargado aún no tiene sucursal vinculada en backend. */
export function isEncargadoDashboardNotReadyError(error: unknown): boolean {
    if (!isApiHttpError(error) || error.status !== 404) return false;
    if (error.apiCode && error.apiCode !== 'NOT_FOUND') {
        return error.apiCode === 'ENCARGADO_SETUP_PENDING';
    }
    // Back sin código propio para este caso: se reconoce por el texto (Fase 8).
    const message = error.message.toLowerCase();
    const detail =
        typeof error.detail === 'string' ? error.detail.toLowerCase() : '';
    return message.includes('encargado') || detail.includes('encargado');
}

export function clearEncargadoSetupStatusCache(): void {
    setupStatusCache = null;
}

export function encargadoPathForSetupStatus(
    status: EncargadoSetupStatus
): string | null {
    if (status === 'none') return ENCARGADO_REGISTER_STEP2;
    if (status === 'manager_only') return ENCARGADO_REGISTER_STEP3;
    return null;
}

export function isEncargadoPanelReady(
    role: import('@/types/auth').AuthRole | undefined,
    setup: EncargadoSetupStatus | undefined
): boolean {
    if (role === 'operativo' || role === 'admin') return true;
    if (role === 'encargado') return setup === 'complete';
    return false;
}
