import type { ApiDomainErrorCode, ApiDomainErrorPayload } from '@loopin/api-contracts';

export class ApiDomainError extends Error {
  readonly code: ApiDomainErrorCode;
  readonly status?: number;
  readonly detail?: unknown;
  readonly fieldErrors?: ApiDomainErrorPayload['fieldErrors'];
  readonly raw?: unknown;

  constructor(payload: ApiDomainErrorPayload) {
    super(payload.message);
    this.name = 'ApiDomainError';
    this.code = payload.code;
    this.status = payload.status;
    this.detail = payload.detail;
    this.fieldErrors = payload.fieldErrors;
    this.raw = payload.raw;
  }
}

export function isApiDomainError(error: unknown): error is ApiDomainError {
  return error instanceof ApiDomainError;
}

export function codeFromStatus(status: number): ApiDomainErrorCode {
  if (status === 401) return 'UNAUTHENTICATED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 422) return 'VALIDATION_ERROR';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 502) return 'PAYMENT_PROVIDER_ERROR';
  return 'UNKNOWN';
}
