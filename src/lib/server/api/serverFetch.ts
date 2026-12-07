import {
    ApiHttpError,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { z } from 'zod';
import { parseContract } from '@/api/contract';
import {
    API_FETCH_TIMEOUT_MS,
    apiFetchSignal,
} from '@/lib/api/fetchTimeout';
import { getServerApiBaseUrl } from '@/lib/server/api/apiBaseUrl';
import { readSessionFromCookies } from '@/lib/server/auth/session-cookie';

export interface ServerFetchOptions extends Omit<RequestInit, 'headers'> {
    token?: string;
    tags?: string[];
    revalidate?: number | false;
    /** Override default API timeout (ms). */
    timeoutMs?: number;
    headers?: Record<string, string>;
}

export async function serverFetch<T>(
    path: string,
    options: ServerFetchOptions = {}
): Promise<T> {
    const {
        token: explicitToken,
        tags,
        revalidate,
        timeoutMs = API_FETCH_TIMEOUT_MS,
        headers = {},
        signal,
        ...init
    } = options;
    const token = explicitToken ?? (await readSessionFromCookies())?.token;
    const apiBase = getServerApiBaseUrl();
    const url = path.startsWith('http') ? path : `${apiBase}${path}`;

    let response: Response;
    try {
        response = await fetch(url, {
            ...init,
            signal: apiFetchSignal(timeoutMs, signal),
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
            next: {
                ...(tags?.length ? { tags } : {}),
                ...(revalidate !== undefined ? { revalidate } : {}),
            },
        });
    } catch (error) {
        const name = error instanceof Error ? error.name : '';
        if (name === 'TimeoutError' || name === 'AbortError') {
            throw new Error(`API timeout after ${timeoutMs}ms: ${path}`);
        }
        throw error;
    }

    if (!response.ok) {
        // Sin cuerpo JSON, `resolveApiDetailMessage` usa el mensaje por status.
        let errorData: ApiErrorBody = {};
        try {
            errorData = (await response.json()) as ApiErrorBody;
        } catch {
            /* empty */
        }
        throw new ApiHttpError(
            resolveApiDetailMessage(errorData, response.status),
            response.status,
            errorData,
            response
        );
    }

    return response.json() as Promise<T>;
}

export async function validatedServerFetch<Schema extends z.ZodTypeAny>(
    path: string,
    schema: Schema,
    options: ServerFetchOptions = {}
): Promise<z.output<Schema>> {
    const value = await serverFetch<unknown>(path, options);
    return parseContract(schema, value, `${options.method ?? 'GET'} ${path}`);
}
