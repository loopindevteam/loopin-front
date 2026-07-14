import {
  localidadesResponseSchema,
  provinciasResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class LookupsApi {
  constructor(private readonly api: ApiClient) {}

  getProvincias() {
    return this.api.get('/provincias', provinciasResponseSchema);
  }

  getLocalidades() {
    return this.api.get('/localidades', localidadesResponseSchema);
  }
}
