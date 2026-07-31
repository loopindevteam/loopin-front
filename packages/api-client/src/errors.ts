import {
  apiDomainErrorCodeSchema,
  type ApiDomainErrorCode,
  type ApiDomainErrorPayload,
} from '@loopin/api-contracts';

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
  if (status === 503) return 'SERVICE_UNAVAILABLE';
  return 'UNKNOWN';
}

/** Prefer backend `detail.code` when it matches a known domain code. */
export function resolveApiErrorCode(
  status: number,
  data: unknown
): ApiDomainErrorCode {
  const fromDetail = extractDetailCode(data);
  if (fromDetail) return fromDetail;
  return codeFromStatus(status);
}

export function extractDetailCode(data: unknown): ApiDomainErrorCode | null {
  const raw = readDetailCode(data);
  if (!raw) return null;
  const parsed = apiDomainErrorCodeSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function extractMessage(data: unknown): string | undefined {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return undefined;

  const detail = 'detail' in data ? data.detail : undefined;
  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object') {
    if ('mensaje' in detail && typeof detail.mensaje === 'string') {
      return detail.mensaje;
    }
    if ('message' in detail && typeof detail.message === 'string') {
      return detail.message;
    }
  }

  if ('mensaje' in data && typeof data.mensaje === 'string') {
    return data.mensaje;
  }
  if ('message' in data && typeof data.message === 'string') {
    return data.message;
  }

  return undefined;
}

function readDetailCode(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  if ('code' in data && typeof data.code === 'string') return data.code;

  const detail = 'detail' in data ? data.detail : undefined;
  if (detail && typeof detail === 'object' && 'code' in detail && typeof detail.code === 'string') {
    return detail.code;
  }

  return null;
}
