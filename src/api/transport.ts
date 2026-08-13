import { ApiClient } from './client';

export interface ApiTransport {
    get<T>(endpoint: string): Promise<T>;
    post<T>(endpoint: string, data: unknown): Promise<T>;
    put<T>(endpoint: string, data: unknown): Promise<T>;
    patch<T>(endpoint: string, data: unknown): Promise<T>;
    delete<T>(endpoint: string): Promise<T>;
}

export function resolveApiTransport(
    input?: ApiTransport | string
): ApiTransport {
    return typeof input === 'string'
        ? new ApiClient(input)
        : input ?? new ApiClient();
}
