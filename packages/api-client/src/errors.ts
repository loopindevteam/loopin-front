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
