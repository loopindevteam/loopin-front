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
        message: extractMessage(data) ?? GENERIC_ERROR_MESSAGE,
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

const GENERIC_ERROR_MESSAGE =
  'Tuvimos un problema y no pudimos completar la operación. Intentá de nuevo en unos minutos.';

function nonEmpty(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/**
 * Mensaje para el usuario: `detail` de texto, `detail.mensaje` de los errores
 * tipados o el `mensaje` que el backend agrega a los 422. Un cuerpo que no es
 * JSON (HTML de un proxy, "Internal Server Error") no se muestra.
 */
function extractMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const detail = 'detail' in data ? data.detail : undefined;
  const fromDetail =
    nonEmpty(detail) ??
    (detail && typeof detail === 'object' && !Array.isArray(detail) && 'mensaje' in detail
      ? nonEmpty(detail.mensaje)
      : undefined);
  return fromDetail ?? nonEmpty('mensaje' in data ? data.mensaje : undefined);
}
