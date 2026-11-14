import { parseContract } from '@/api/contract';
import { buildAdminSearchParams } from '@/api/adminQuery';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    adminComplianceJobResponseSchema,
    adminBillingPagosQuerySchema,
    adminBillingPagosResponseSchema,
    adminBillingSucursalesQuerySchema,
    adminBillingSucursalesResponseSchema,
    adminBillingSuscripcionesQuerySchema,
    adminBillingSuscripcionesResponseSchema,
    adminSubscriptionDetailResponseSchema,
    type AdminBillingPagosQuery,
    type AdminBillingPagosResponse,
    type AdminBillingSucursalesQuery,
    type AdminBillingSucursalesResponse,
    type AdminBillingSuscripcionesQuery,
    type AdminBillingSuscripcionesResponse,
    type AdminComplianceJobResponse,
    type AdminSubscriptionDetailResponse,
} from '@/types/domain/adminAnalytics';

export class AdminBillingApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getSucursales(
        query: AdminBillingSucursalesQuery = {}
    ): Promise<AdminBillingSucursalesResponse> {
        const params = adminBillingSucursalesQuerySchema.parse(query);
        return parseContract(
            adminBillingSucursalesResponseSchema,
            await this.api.get(
                `/admin/billing/sucursales${buildAdminSearchParams(params)}`
            ),
            'GET /admin/billing/sucursales'
        );
    }

    async getComplianceRefreshStatus(): Promise<AdminComplianceJobResponse> {
        return parseContract(
            adminComplianceJobResponseSchema,
            await this.api.get('/admin/billing/sucursales/compliance/refresh'),
            'GET /admin/billing/sucursales/compliance/refresh'
        );
    }

    async getSuscripciones(
        query: AdminBillingSuscripcionesQuery = {}
    ): Promise<AdminBillingSuscripcionesResponse> {
        const params = adminBillingSuscripcionesQuerySchema.parse(query);
        return parseContract(
            adminBillingSuscripcionesResponseSchema,
            await this.api.get(
                `/admin/billing/suscripciones${buildAdminSearchParams(params)}`
            ),
            'GET /admin/billing/suscripciones'
        );
    }

    async getSuscripcionDetalle(
        susId: number
    ): Promise<AdminSubscriptionDetailResponse> {
        return parseContract(
            adminSubscriptionDetailResponseSchema,
            await this.api.get(`/admin/billing/suscripciones/${susId}`),
            'GET /admin/billing/suscripciones/{sus_id}'
        );
    }

    async getSuscripcionPagos(
        susId: number,
        query: AdminBillingPagosQuery = {}
    ): Promise<AdminBillingPagosResponse> {
        const params = adminBillingPagosQuerySchema.parse(query);
        return parseContract(
            adminBillingPagosResponseSchema,
            await this.api.get(
                `/admin/billing/suscripciones/${susId}/pagos${buildAdminSearchParams(params)}`
            ),
            'GET /admin/billing/suscripciones/{sus_id}/pagos'
        );
    }
}
