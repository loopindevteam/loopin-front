// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (B-02).
import { z } from 'zod';
import {
  GENERIC_ERROR_MESSAGE,
  categoryFor,
  extractApiErrorMessage,
  isApiProblem,
  readApiErrorCode,
  readApiFieldErrors,
} from '@loopin/api-contracts';
import { ApiDomainError } from './errors';

export type TokenProvider = () => Promise<string | null> | string | null;

export type ApiClientOptions = {
  baseUrl: string;
  getToken?: TokenProvider;
  fetchImpl?: typeof fetch;
};

export class ApiClient {
  private readonly baseUrl: string;
  private readonly getToken?: TokenProvider;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.getToken = options.getToken;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async get<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema
  ): Promise<z.infer<TSchema>> {
    return this.request(path, schema, { method: 'GET' });
  }

  async post<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema,
    body?: unknown
  ): Promise<z.infer<TSchema>> {
    return this.request(path, schema, {
      method: 'POST',
      body: JSON.stringify(body ?? {}),
    });
  }

  private async request<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema,
    init: RequestInit
  ): Promise<z.infer<TSchema>> {
    const token = await this.getToken?.();
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });

    const data = await readJson(response);

    if (!response.ok) {
      const apiCode = readApiErrorCode(data);
      const fieldErrors = readApiFieldErrors(data);
      throw new ApiDomainError({
        code: categoryFor(apiCode, response.status),
        status: response.status,
        message: extractApiErrorMessage(data) ?? GENERIC_ERROR_MESSAGE,
        detail: data,
        raw: data,
        apiCode,
        params: isApiProblem(data) ? data.params : undefined,
        fieldErrors: fieldErrors.length ? fieldErrors : undefined,
        requestId:
          (isApiProblem(data) ? data.request_id : undefined) ??
          response.headers?.get?.('x-request-id') ??
          null,
      });
    }

    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new ApiDomainError({
        code: 'INVALID_RESPONSE',
        status: response.status,
        message: 'La API devolvió una respuesta inesperada',
        detail: parsed.error.flatten(),
        raw: data,
      });
    }

    return parsed.data;
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
