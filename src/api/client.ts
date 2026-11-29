import { auth } from '@/auth/firebase';
import { logger } from '@/utils/logger';
import {
    ApiHttpError,
    isApiHttpError,
    messageForHttpStatus,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { API_FETCH_TIMEOUT_MS, apiFetchSignal } from '@/lib/api/fetchTimeout';
import { clearServerSession } from '@/lib/auth/syncServerSession';

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL || '';

function throwApiHttpError(response: Response, errorData: ApiErrorBody): never {
    if (response.status === 401) {
        // El 401 de texto del token es genérico: se usa el mensaje de sesión
        // vencida. Los 401 tipados (p. ej. RECENT_LOGIN_REQUIRED) traen su
        // propio `mensaje`.
        const typedDetail =
            errorData.detail && typeof errorData.detail === 'object'
                ? resolveApiDetailMessage(errorData, 401)
                : undefined;
        throw new ApiHttpError(
            typedDetail || messageForHttpStatus(401),
            401,
            errorData
        );
    }

    throw new ApiHttpError(
        resolveApiDetailMessage(errorData, response.status),
        response.status,
        errorData,
        response
    );
}

async function readErrorBody(response: Response): Promise<ApiErrorBody> {
    try {
        const body = (await response.json()) as unknown;
        return body && typeof body === 'object' ? (body as ApiErrorBody) : {};
    } catch {
        // Cuerpo vacío o no JSON (proxy, HTML): se usa el mensaje por status.
        return {};
    }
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
                const errorData = await readErrorBody(response);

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
                const errorData = await readErrorBody(response);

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
