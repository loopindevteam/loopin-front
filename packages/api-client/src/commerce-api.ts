import {
  publicProductsBySucursalResponseSchema,
  publicProductsResponseSchema,
  publicPromotionsBySucursalResponseSchema,
  publicSucursalesResponseSchema,
  rubrosResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

const HOME_FEED_LIMIT = 20;

export type GetPublicProductsParams = {
  limite?: number;
  cursor?: number | null;
};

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

  /**
   * Global product feed for Home.
   * Backend: `GET /productos?limite=&cursor=` (cached public catalog on first page).
   */
  getPublicProducts(params: GetPublicProductsParams = {}) {
    const limite = params.limite ?? HOME_FEED_LIMIT;
    const search = new URLSearchParams({ limite: String(limite) });
    if (params.cursor != null) {
      search.set('cursor', String(params.cursor));
    }
    return this.api.get(`/productos?${search.toString()}`, publicProductsResponseSchema);
  }

  /**
   * Global promotions feed for Home.
   * Backend: `GET /codigos_promocion/publicos` (no query params; slice client-side).
   */
  async getPublicPromotions(limite = HOME_FEED_LIMIT) {
    const response = await this.api.get(
      '/codigos_promocion/publicos',
      publicPromotionsBySucursalResponseSchema
    );

    return {
      ...response,
      codigos_promocionales: response.codigos_promocionales.slice(0, limite),
    };
  }
}
