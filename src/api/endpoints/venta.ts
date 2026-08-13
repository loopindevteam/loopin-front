import { ApiClient } from '@/api/client';
import {
    createCursorPaginationSearchParams,
    type CursorPaginationMeta,
} from '@/api/cursorPagination';
import {
    Compra,
    CompraAltaResponse,
    CompraFormData,
    ComprasHistorialResponse,
    CompraAnularResponse,
    ClienteCompraSearchPayload,
    ClienteCompraSearchResponse,
} from '@/types/venta';
import { VENTAS_FETCH_LIMITE } from '@/lib/ventas/ventasListUtils';

interface ComprasHistorialApiResponse {
    compras: Compra[];
    mensaje: string;
    paginacion?: CursorPaginationMeta & { total?: number };
}

export class VentaService {
    private api: ApiClient;

    constructor(apiBaseURL?: string) {
        const baseURL = apiBaseURL || process.env.NEXT_PUBLIC_API_BASE_URL || '';
        this.api = new ApiClient(baseURL);
    }

    /** GET `/compras/historial` — solo `limite` y `cursor` opcional. */
    async getVentasPage(
        cursor: number | null | undefined,
        limite: number
    ): Promise<ComprasHistorialApiResponse> {
        const params = createCursorPaginationSearchParams({
            cursor: cursor ?? undefined,
            limite,
        });
        return this.api.get<ComprasHistorialApiResponse>(
            `/compras/historial?${params.toString()}`
        );
    }

    /** Recorre todas las páginas del historial (search/filtros son locales en el hook). */
    async fetchAllVentas(limite = VENTAS_FETCH_LIMITE): Promise<Compra[]> {
        const all: Compra[] = [];
        let cursor: number | undefined;

        for (let guard = 0; guard < 500; guard++) {
            const raw = await this.getVentasPage(cursor ?? null, limite);
            all.push(...(raw.compras ?? []));

            const pag = raw.paginacion;
            if (!pag?.hay_mas || pag.siguiente_cursor == null) {
                break;
            }
            cursor = pag.siguiente_cursor;
        }

        return all;
    }

    /** @deprecated Usar fetchAllVentas + filtro local. Mantenido por compatibilidad. */
    async getVentas(): Promise<ComprasHistorialResponse> {
        const compras = await this.fetchAllVentas();
        return {
            compras,
            mensaje: '',
            paginacion: {
                limite: compras.length,
                hay_mas: false,
                siguiente_cursor: null,
                total: compras.length,
            },
        };
    }

    async buscarClientes(
        payload: ClienteCompraSearchPayload,
        signal?: AbortSignal
    ): Promise<ClienteCompraSearchResponse> {
        return this.api.post<ClienteCompraSearchResponse>(
            '/encargado_sucursal/clientes/buscar',
            payload,
            { signal }
        );
    }

    async createVenta(data: CompraFormData): Promise<CompraAltaResponse> {
        return this.api.post('/compras/alta', data);
    }

    async anularVenta(idCompra: number): Promise<CompraAnularResponse> {
        return this.api.post<CompraAnularResponse>(`/compras/anular/${idCompra}`, {});
    }
}
