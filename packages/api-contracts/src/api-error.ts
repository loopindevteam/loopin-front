import { z } from 'zod';

export const apiDomainErrorCodeSchema = z.enum([
  'UNAUTHENTICATED',
  'EMAIL_NOT_VERIFIED',
  'FORBIDDEN',
  'ACCOUNT_INACTIVE',
  'RECENT_LOGIN_REQUIRED',
  'USER_INACTIVE',
  'FEATURE_NOT_INCLUDED',
  'PLAN_LIMIT_REACHED',
  'CONFLICT',
  'VALIDATION_ERROR',
  'TYC_ACCEPTANCE_REQUIRED',
  'TYC_VERSION_OUTDATED',
  'TYC_NOT_CONFIGURED',
  'NOT_FOUND',
  'RATE_LIMITED',
  'PAYMENT_PROVIDER_ERROR',
  'SERVICE_UNAVAILABLE',
  'INVALID_RESPONSE',
  'NETWORK_ERROR',
  'UNKNOWN',
]);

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
};
