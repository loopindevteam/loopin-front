import { auth } from '@/auth/firebase';
import { logger } from '@/utils/logger';
import { ApiHttpError, isApiHttpError, type ApiErrorBody } from '@/types/api-error';
import { API_FETCH_TIMEOUT_MS, apiFetchSignal } from '@/lib/api/fetchTimeout';
import { clearServerSession } from '@/lib/auth/syncServerSession';

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL || '';

/** Convierte `detail` de FastAPI (string | array de validación | objeto) en texto legible para toasts y Error.message */
function formatHttpErrorMessage(
    errorData: { detail?: unknown; message?: string },
    status: number,
    fallback: string
): string {
    const detail = errorData.detail;

    if (detail !== undefined && detail !== null) {
        if (typeof detail === 'string' && detail.trim()) {
            return detail;
        }
        if (Array.isArray(detail) && detail.length > 0) {
            const parts = detail.map((item: unknown) => {
                if (item && typeof item === 'object' && 'msg' in item) {
                    const o = item as { msg?: string; loc?: unknown[] };
                    const loc = Array.isArray(o.loc)
                        ? o.loc.filter((x) => x !== 'body').join(' › ')
                        : '';
                    const m = o.msg ?? '';
                    return loc ? `${loc}: ${m}` : m;
                }
                if (typeof item === 'string') return item;
                try {
                    return JSON.stringify(item);
                } catch {
                    return String(item);
                }
            });
            const joined = parts.filter(Boolean).join('; ');
            if (joined) return joined;
        } else if (typeof detail === 'object') {
            const record = detail as { mensaje?: unknown; message?: unknown; detail?: unknown };
            if (typeof record.mensaje === 'string' && record.mensaje.trim()) {
                return record.mensaje;
            }
            if (typeof record.message === 'string' && record.message.trim()) {
                return record.message;
            }
            try {
                return JSON.stringify(detail);
            } catch {
                return fallback;
            }
        } else if (String(detail).trim()) {
            return String(detail);
        }
    }

    if (errorData.message && typeof errorData.message === 'string' && errorData.message.trim()) {
        return errorData.message;
    }

    return fallback || `HTTP error! status: ${status}`;
}

function throwApiHttpError(response: Response, errorData: ApiErrorBody): never {
    if (response.status === 401) {
        const detail =
            typeof errorData.detail === 'string' ? errorData.detail : undefined;
        throw new ApiHttpError(
            detail || 'No autorizado. Por favor, inicia sesión nuevamente.',
            401,
            errorData
        );
    }

    if (response.status === 403) {
        throw new ApiHttpError(
            formatHttpErrorMessage(
                errorData,
                response.status,
                'No tienes permisos para realizar esta acción.'
            ),
            403,
            errorData,
            response
        );
    }

    throw new ApiHttpError(
        formatHttpErrorMessage(
            errorData,
            response.status,
            `HTTP error! status: ${response.status}`
        ),
        response.status,
        errorData,
        response
    );
}

export class ApiClient {
    private static readonly SESSION_MIN_REMAINING_MS = 5 * 60 * 1000;

    private baseURL: string;

    constructor(baseURL: string = URI_API) {
        this.baseURL = baseURL;
    }

    /** Comprueba si el token Firebase tiene más de 5 minutos antes de expirar */
    async validateSession(): Promise<boolean> {
        try {
            await auth.authStateReady();
            const user = auth.currentUser;
            if (!user) return false;

            const tokenResult = await user.getIdTokenResult();
            const expirationTime = new Date(tokenResult.expirationTime).getTime();
            return expirationTime - Date.now() > ApiClient.SESSION_MIN_REMAINING_MS;
        } catch {
            return false;
        }
    }

    private async getAuthToken(): Promise<string | null> {
        try {
            await auth.authStateReady();
            const user = auth.currentUser;
            if (!user) return null;

            const shouldRefresh = !(await this.validateSession());
            return await user.getIdToken(shouldRefresh);
        } catch (error) {
            logger.error('ApiClient: error obteniendo token:', error);
            return null;
        }
    }

    private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;

        const token = await this.getAuthToken();
        const { signal, headers, ...rest } = options;

        const config: RequestInit = {
            ...rest,
            signal: apiFetchSignal(API_FETCH_TIMEOUT_MS, signal),
            headers: {
                'Content-Type': 'application/json',
                // Incluir token si existe
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...headers,
            },
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                let errorData: ApiErrorBody;

                try {
                    errorData = (await response.json()) as ApiErrorBody;
                } catch {
                    errorData = { detail: `HTTP error! status: ${response.status}` };
                }

                if (response.status === 401) {
                    await clearServerSession();
                }
                throwApiHttpError(response, errorData);
            }

            return await response.json();
        } catch (error) {
            // Si ya es un error que lanzamos arriba, no lo envolvemos
            if (isApiHttpError(error)) {
                throw error;
            }

            if (
                (error instanceof DOMException && error.name === 'AbortError') ||
                (error instanceof Error && error.name === 'AbortError')
            ) {
                throw error;
            }

            throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    // Método especial para FormData (sin Content-Type)
    private async requestFormData<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;

        // Obtener token automáticamente
        const token = await this.getAuthToken();
        const { signal, headers, ...rest } = options;

        const config: RequestInit = {
            ...rest,
            signal: apiFetchSignal(API_FETCH_TIMEOUT_MS, signal),
            headers: {
                // NO incluir Content-Type para FormData, el browser lo maneja automáticamente
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...headers,
            },
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                let errorData: ApiErrorBody;

                try {
                    errorData = (await response.json()) as ApiErrorBody;
                } catch {
                    errorData = { detail: `HTTP error! status: ${response.status}` };
                }

                if (response.status === 401) {
                    await clearServerSession();
                }
                throwApiHttpError(response, errorData);
            }

            return await response.json();
        } catch (error) {
            if (isApiHttpError(error)) {
                throw error;
            }

            throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    async get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'GET' });
    }

    async post<T>(
        endpoint: string,
        data: unknown,
        init?: { signal?: AbortSignal }
    ): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
            signal: init?.signal,
        });
    }

    // NUEVO: POST para FormData
    async postFormData<T>(endpoint: string, data: FormData): Promise<T> {
        return this.requestFormData<T>(endpoint, {
            method: 'POST',
            body: data,
        });
    }

    async put<T>(endpoint: string, data: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async patch<T>(endpoint: string, data: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    // NUEVO: PUT para FormData  
    async putFormData<T>(endpoint: string, data: FormData): Promise<T> {
        return this.requestFormData<T>(endpoint, {
            method: 'PUT',
            body: data,
        });
    }

    async delete<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }
}
