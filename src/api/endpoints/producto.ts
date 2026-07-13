import { ApiClient } from '@/api/client';
import {
    Product,
    ProductoFormData,
    ProductoEndpoints,
    ProductoApiResponse
} from '@/types/product';
import { createCursorPaginationSearchParams } from '@/api/cursorPagination';

const PRODUCTOS_FETCH_LIMITE = 100;

export class ProductoService {
    private api: ApiClient;
    private endpoints: ProductoEndpoints;

    constructor(
        apiBaseURL?: string,
        endpoints?: Partial<ProductoEndpoints>
    ) {
        const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
        this.api = new ApiClient(baseURL);
        this.endpoints = {
            getAll: '/productos',
            getSucursal: '/productos/negocio_sucursal',
            getById: '/productos/:id',
            create: '/productos',
            update: '/productos/:id',
            delete: '/productos/:id',
            updatePhoto: '/productos/foto',
            ...endpoints
        };
    }

    /** GET `/productos` — catálogo cliente con cursor y `limite`. */
    async getProductos(cursorParams: {
        cursor?: number | null;
        limite: number;
    }): Promise<ProductoApiResponse> {
        const params = createCursorPaginationSearchParams(cursorParams);
        return this.api.get(`${this.endpoints.getAll}?${params}`);
    }

    /** GET `/productos/negocio_sucursal` — todos los productos del encargado/operativo. */
    async getProductosNegocioSucursal(): Promise<ProductoApiResponse> {
        const response = await this.api.get<ProductoApiResponse>(
            this.endpoints.getSucursal
        );
        const total = response.productos?.length ?? 0;
        return {
            ...response,
            paginacion: {
                total,
                limite: total,
                hay_mas: false,
                siguiente_cursor: null,
            },
        };
    }

    /** Recorre todas las páginas (p. ej. mapa de categorías). */
    async fetchAllProductos(limite = PRODUCTOS_FETCH_LIMITE): Promise<Product[]> {
        const all: Product[] = [];
        let cursor: number | undefined;

        for (let guard = 0; guard < 500; guard++) {
            const raw = await this.getProductos({
                cursor: cursor ?? undefined,
                limite,
            });
            all.push(...(raw.productos ?? []));

            const pag = raw.paginacion;
            if (!pag?.hay_mas || pag.siguiente_cursor == null) {
                break;
            }
            cursor = pag.siguiente_cursor;
        }

        return all;
    }

    async getProductoById(id: number): Promise<{ producto: Product; mensaje: string }> {
        const endpoint = this.endpoints.getById.replace(':id', id.toString());
        return this.api.get(endpoint);
    }

    async createProducto(data: FormData): Promise<{ producto: Product; mensaje: string }> {
        return this.api.postFormData(this.endpoints.create, data);
    }

    async updateProductoPhoto(id: number, file: File): Promise<{ mensaje: string }> {
        const formData = new FormData();
        formData.append('file', file);

        const params = new URLSearchParams({ id: id.toString() });
        return this.api.postFormData(`${this.endpoints.updatePhoto}?${params}`, formData);
    }

    async updateProductoData(id: number, data: ProductoFormData): Promise<{ producto: Product; mensaje: string }> {
        const endpoint = this.endpoints.update.replace(':id', id.toString());
        return this.api.put(endpoint, data);
    }

    async updateProducto(id: number, data: FormData): Promise<{ producto: Product; mensaje: string }> {
        const endpoint = this.endpoints.update.replace(':id', id.toString());
        return this.api.putFormData(endpoint, data);
    }

    async deleteProducto(id: number): Promise<{ mensaje: string }> {
        const endpoint = this.endpoints.delete.replace(':id', id.toString());
        return this.api.delete(endpoint);
    }
}
