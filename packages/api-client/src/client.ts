import { z } from 'zod';
import { ApiDomainError, codeFromStatus } from './errors';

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

  async put<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema,
    body?: unknown
  ): Promise<z.infer<TSchema>> {
    return this.request(path, schema, {
      method: 'PUT',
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
      throw new ApiDomainError({
        code: codeFromStatus(response.status),
        status: response.status,
        message: extractMessage(data) ?? 'Error de API',
        detail: data,
        raw: data,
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

function extractMessage(data: unknown): string | undefined {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return undefined;
  const detail = 'detail' in data ? data.detail : undefined;
  if (typeof detail === 'string') return detail;
  const message = 'mensaje' in data ? data.mensaje : undefined;
  return typeof message === 'string' ? message : undefined;
}
