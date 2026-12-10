// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (B-02).
import { NETWORK_ERROR_MESSAGE } from '@loopin/api-contracts';
import type { ApiDomainErrorCode, ApiDomainErrorPayload } from '@loopin/api-contracts';

export class ApiDomainError extends Error {
  readonly code: ApiDomainErrorCode;
  readonly status?: number;
  readonly detail?: unknown;
  readonly fieldErrors?: ApiDomainErrorPayload['fieldErrors'];
  readonly raw?: unknown;
  /** Código del back (`PLAN_LIMIT_REACHED`, `NOT_FOUND`...); `code` es la categoría. */
  readonly apiCode: string | null;
  readonly params?: Record<string, unknown>;
  readonly requestId: string | null;

  constructor(payload: ApiDomainErrorPayload) {
    super(payload.message);
    this.name = 'ApiDomainError';
    this.code = payload.code;
    this.status = payload.status;
    this.detail = payload.detail;
    this.fieldErrors = payload.fieldErrors;
    this.raw = payload.raw;
    this.apiCode = payload.apiCode ?? null;
    this.params = payload.params;
    this.requestId = payload.requestId ?? null;
  }
}

export function isApiDomainError(error: unknown): error is ApiDomainError {
  return error instanceof ApiDomainError;
}

/**
 * Mensaje para el usuario de un error de una request: el `detail` del back si
 * la API respondió con un error, el de conexión si `fetch` no llegó a la API
 * (`TypeError`) y `fallback` para el resto (por ejemplo, una respuesta que no
 * cumple el schema).
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (isApiDomainError(error)) {
    const hasApiMessage =
      error.status !== undefined && error.code !== 'INVALID_RESPONSE' && error.message.trim();
    return hasApiMessage ? error.message.trim() : fallback;
  }
  if (error instanceof TypeError) return NETWORK_ERROR_MESSAGE;
  return fallback;
}
