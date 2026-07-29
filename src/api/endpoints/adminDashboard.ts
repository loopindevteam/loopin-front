import { parseContract } from '@/api/contract';
import { buildAdminSearchParams } from '@/api/adminQuery';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    adminCanjesQuerySchema,
    adminCanjesResponseSchema,
    adminComprasQuerySchema,
    adminComprasResponseSchema,
    adminCrecimientoQuerySchema,
    adminCrecimientoResponseSchema,
    adminFiltrosQuerySchema,
    adminFiltrosResponseSchema,
    adminOperacionesQuerySchema,
    adminOperacionesResponseSchema,
    adminResumenResponseSchema,
    adminScopeFiltersSchema,
    type AdminCanjesQuery,
    type AdminCanjesResponse,
    type AdminComprasQuery,
    type AdminComprasResponse,
    type AdminCrecimientoQuery,
    type AdminCrecimientoResponse,
    type AdminFiltrosQuery,
    type AdminFiltrosResponse,
    type AdminOperacionesQuery,
    type AdminOperacionesResponse,
    type AdminResumenResponse,
    type AdminScopeFilters,
} from '@/types/domain/adminAnalytics';

export class AdminDashboardApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getFiltros(query: AdminFiltrosQuery = {}): Promise<AdminFiltrosResponse> {
        const params = adminFiltrosQuerySchema.parse(query);
        return parseContract(
            adminFiltrosResponseSchema,
            await this.api.get(
                `/admin/dashboard/filtros${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/filtros'
        );
    }

    async getResumen(query: AdminScopeFilters = {}): Promise<AdminResumenResponse> {
        const params = adminScopeFiltersSchema.parse(query);
        return parseContract(
            adminResumenResponseSchema,
            await this.api.get(
                `/admin/dashboard/resumen${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/resumen'
        );
    }

    async getCompras(query: AdminComprasQuery = {}): Promise<AdminComprasResponse> {
        const params = adminComprasQuerySchema.parse(query);
        return parseContract(
            adminComprasResponseSchema,
            await this.api.get(
                `/admin/dashboard/compras${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/compras'
        );
    }

    async getCanjes(query: AdminCanjesQuery = {}): Promise<AdminCanjesResponse> {
        const params = adminCanjesQuerySchema.parse(query);
        return parseContract(
            adminCanjesResponseSchema,
            await this.api.get(
                `/admin/dashboard/canjes${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/canjes'
        );
    }

    async getCrecimiento(
        query: AdminCrecimientoQuery = {}
    ): Promise<AdminCrecimientoResponse> {
        const params = adminCrecimientoQuerySchema.parse(query);
        return parseContract(
            adminCrecimientoResponseSchema,
            await this.api.get(
                `/admin/dashboard/crecimiento${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/crecimiento'
        );
    }

    async getOperaciones(
        query: AdminOperacionesQuery = {}
    ): Promise<AdminOperacionesResponse> {
        const params = adminOperacionesQuerySchema.parse(query);
        return parseContract(
            adminOperacionesResponseSchema,
            await this.api.get(
                `/admin/dashboard/operaciones${buildAdminSearchParams(params)}`
            ),
            'GET /admin/dashboard/operaciones'
        );
    }
}
