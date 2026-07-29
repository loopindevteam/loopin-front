import {
    ApiHttpError,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { z } from 'zod';
import { parseContract } from '@/api/contract';
import { readSessionFromCookies } from '@/lib/server/auth/session-cookie';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export interface ServerFetchOptions extends Omit<RequestInit, 'headers'> {
    token?: string;
    tags?: string[];
    revalidate?: number | false;
    headers?: Record<string, string>;
}

export async function serverFetch<T>(
    path: string,
    options: ServerFetchOptions = {}
): Promise<T> {
    const { token: explicitToken, tags, revalidate, headers = {}, ...init } = options;
    const token = explicitToken ?? (await readSessionFromCookies())?.token;
    const url = path.startsWith('http') ? path : `${API_BASE}${path}`;

    const response = await fetch(url, {
        ...init,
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

    if (!response.ok) {
        let errorData: ApiErrorBody = { detail: `HTTP ${response.status}` };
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
