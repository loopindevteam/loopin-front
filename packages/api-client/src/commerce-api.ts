import {
  publicProductsBySucursalResponseSchema,
  publicPromotionsBySucursalResponseSchema,
  publicSucursalesResponseSchema,
  rubrosResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class CommerceApi {
  constructor(private readonly api: ApiClient) {}

  getPublicSucursales() {
    return this.api.get('/sucursales', publicSucursalesResponseSchema);
  }

  getRubros() {
    return this.api.get('/rubros', rubrosResponseSchema);
  }

  getPublicProductsBySucursal(negId: number, sucId: number) {
    return this.api.get(
      `/productos/negocio_sucursal/${negId}/${sucId}`,
      publicProductsBySucursalResponseSchema
    );
  }

  getPublicPromotionsBySucursal(negId: number, sucId: number) {
    return this.api.get(
      `/codigos_promocion/${negId}/${sucId}`,
      publicPromotionsBySucursalResponseSchema
    );
  }
}
