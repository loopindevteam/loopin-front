import { z } from 'zod';

export const apiDomainErrorCodeSchema = z.enum([
  'UNAUTHENTICATED',
  'EMAIL_NOT_VERIFIED',
  'FORBIDDEN',
  'FEATURE_NOT_INCLUDED',
  'PLAN_LIMIT_REACHED',
  'CONFLICT',
  'VALIDATION_ERROR',
  'IMAGE_CONTENT_REJECTED',
  'IMAGE_MODERATION_UNAVAILABLE',
  'TYC_ACCEPTANCE_REQUIRED',
  'TYC_VERSION_OUTDATED',
  'TYC_NOT_CONFIGURED',
  'NOT_FOUND',
  'RATE_LIMITED',
  'PAYMENT_PROVIDER_ERROR',
  'INVALID_RESPONSE',
  'NETWORK_ERROR',
  'UNKNOWN',
]);

/** Categoría del error para la UI. El código del back va en `apiCode`. */
export type ApiDomainErrorCode = z.infer<typeof apiDomainErrorCodeSchema>;

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiDomainErrorPayload = {
  code: ApiDomainErrorCode;
  message: string;
  status?: number;
  detail?: unknown;
  fieldErrors?: ApiFieldError[];
  raw?: unknown;
  /** Código del back (`PLAN_LIMIT_REACHED`, `NOT_FOUND`...). */
  apiCode?: string | null;
  params?: Record<string, unknown>;
  requestId?: string | null;
};

export const GENERIC_ERROR_MESSAGE =
  'Tuvimos un problema y no pudimos completar la operación. Intentá de nuevo en unos minutos.';

export const NETWORK_ERROR_MESSAGE =
  'No pudimos conectarnos con Loopin. Revisá tu conexión a internet e intentá de nuevo.';

/** Campo rechazado en un error de la API (`errors[]` de Problem Details). */
export type ApiProblemFieldError = {
  /** Ruta del dato en el cuerpo enviado, sin `body`: `usuario.usu_dni`. */
  campo: string;
  code: string;
  detail: string;
};

/** Respuesta de error del back (RFC 9457, `application/problem+json`). */
export type ApiProblem = {
  type: string;
  title?: string;
  status?: number;
  code: string;
  detail: string;
  instance?: string;
  request_id?: string;
  params?: Record<string, unknown>;
  errors?: ApiProblemFieldError[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmpty(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function isApiProblem(value: unknown): value is ApiProblem {
  return (
    isRecord(value) &&
    typeof value.type === 'string' &&
    typeof value.code === 'string' &&
    typeof value.detail === 'string'
  );
}

/** Agrega el código para soporte al mensaje de un error interno. */
export function withSupportCode(message: string, requestId: string | null | undefined): string {
  if (!requestId) return message;
  return `${message} Si sigue pasando, escribinos con el código ${requestId}.`;
}

/**
 * Mensaje para el usuario de un cuerpo de error: el `detail` de Problem
 * Details (con el código para soporte si es un error interno) o, en la forma
 * anterior, el `detail` de texto, `detail.mensaje` o el `mensaje` de un 422.
 * Un cuerpo que no es JSON (HTML de un proxy, "Internal Server Error") no se
 * muestra: devuelve `undefined`.
 */
export function extractApiErrorMessage(data: unknown): string | undefined {
  if (isApiProblem(data)) {
    const message = nonEmpty(data.detail);
    if (!message) return undefined;
    return data.code === 'INTERNAL_ERROR' ? withSupportCode(message, nonEmpty(data.request_id)) : message;
  }
  if (!isRecord(data)) return undefined;
  const detail = data.detail;
  return (
    nonEmpty(detail) ??
    (isRecord(detail) ? nonEmpty(detail.mensaje) : undefined) ??
    nonEmpty(data.mensaje)
  );
}

/** Código del back de un cuerpo de error (Problem Details o `detail.code`). */
export function readApiErrorCode(data: unknown): string | null {
  if (isApiProblem(data)) return data.code;
  if (isRecord(data) && isRecord(data.detail)) return nonEmpty(data.detail.code) ?? null;
  return null;
}

/** Campos rechazados de un cuerpo de error en Problem Details. */
export function readApiFieldErrors(data: unknown): ApiFieldError[] {
  if (!isApiProblem(data) || !Array.isArray(data.errors)) return [];
  return data.errors.flatMap((item) => {
    if (!isRecord(item)) return [];
    const field = nonEmpty(item.campo);
    const message = nonEmpty(item.detail);
    return field && message ? [{ field, message }] : [];
  });
}

/** Categorías con código propio del back; el resto sale del status. */
const CATEGORY_BY_API_CODE: Record<string, ApiDomainErrorCode> = {
  PLAN_LIMIT_REACHED: 'PLAN_LIMIT_REACHED',
  PLAN_FEATURE_NOT_AVAILABLE: 'FEATURE_NOT_INCLUDED',
  IMAGE_CONTENT_REJECTED: 'IMAGE_CONTENT_REJECTED',
  IMAGE_MODERATION_UNAVAILABLE: 'IMAGE_MODERATION_UNAVAILABLE',
  TYC_ACCEPTANCE_REQUIRED: 'TYC_ACCEPTANCE_REQUIRED',
  TYC_VERSION_OUTDATED: 'TYC_VERSION_OUTDATED',
  TYC_NOT_CONFIGURED: 'TYC_NOT_CONFIGURED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
};

export function categoryFromStatus(status: number): ApiDomainErrorCode {
  if (status === 401) return 'UNAUTHENTICATED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 400 || status === 422) return 'VALIDATION_ERROR';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 502) return 'PAYMENT_PROVIDER_ERROR';
  return 'UNKNOWN';
}

export function categoryFor(apiCode: string | null, status: number): ApiDomainErrorCode {
  if (status === 401) return 'UNAUTHENTICATED';
  return (apiCode ? CATEGORY_BY_API_CODE[apiCode] : undefined) ?? categoryFromStatus(status);
}
