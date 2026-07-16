import {
  publicProductsBySucursalResponseSchema,
  publicPromotionsBySucursalResponseSchema,
  publicSucursalesResponseSchema,
  rubrosResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';
import { isApiDomainError } from './errors';

const HOME_FEED_LIMIT = 20;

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
   * Prefers anticipated `GET /productos/publicos?limite=` then falls back to `GET /productos`.
   */
  async getPublicProducts(limite = HOME_FEED_LIMIT) {
    let response;
    try {
      response = await this.api.get(
        `/productos/publicos?limite=${limite}`,
        publicProductsBySucursalResponseSchema
      );
    } catch (error) {
      if (!isNotFound(error)) throw error;
      response = await this.api.get('/productos', publicProductsBySucursalResponseSchema);
    }

    return {
      ...response,
      productos: response.productos.slice(0, limite),
    };
  }

  /**
   * Global promotions feed for Home.
   * Prefers `GET /codigos_promocion/publicos?limite=` then falls back without query params.
   */
  async getPublicPromotions(limite = HOME_FEED_LIMIT) {
    let response;
    try {
      response = await this.api.get(
        `/codigos_promocion/publicos?limite=${limite}`,
        publicPromotionsBySucursalResponseSchema
      );
    } catch (error) {
      if (!isNotFound(error) && !isBadRequest(error)) throw error;
      response = await this.api.get(
        '/codigos_promocion/publicos',
        publicPromotionsBySucursalResponseSchema
      );
    }

    return {
      ...response,
      codigos_promocionales: response.codigos_promocionales.slice(0, limite),
    };
  }
}

function isNotFound(error: unknown) {
  return isApiDomainError(error) && error.status === 404;
}

function isBadRequest(error: unknown) {
  return isApiDomainError(error) && error.status === 400;
}
