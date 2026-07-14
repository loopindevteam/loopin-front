import {
  clienteCredentialsResponseSchema,
  createClienteCredentialResponseSchema,
  type CreateClienteCredentialRequest,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class CredentialsApi {
  constructor(private readonly api: ApiClient) {}

  getActiveCredentials() {
    return this.api.get('/tarjetas/1', clienteCredentialsResponseSchema);
  }

  createCredential(request: CreateClienteCredentialRequest) {
    return this.api.post('/tarjeta', createClienteCredentialResponseSchema, request);
  }
}
