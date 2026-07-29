import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    businessContextResponseSchema,
    businessGenerationRequestSchema,
    businessGenerationResponseSchema,
    localidadesResponseSchema,
    managerRegistrationRequestSchema,
    managerRegistrationResponseSchema,
    provinciasResponseSchema,
    roleValidationResponseSchema,
    rubrosResponseSchema,
    sidebarCountsResponseSchema,
    type BusinessContextResponse,
    type BusinessGenerationRequest,
    type BusinessGenerationResponse,
    type LocalidadesResponse,
    type ManagerRegistrationRequest,
    type ManagerRegistrationResponse,
    type ProvinciasResponse,
    type RubrosResponse,
    type SidebarCountsResponse,
} from '@/types/domain/business';

export class BusinessApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async registerManager(
        request: ManagerRegistrationRequest
    ): Promise<ManagerRegistrationResponse> {
        const payload = parseContract(
            managerRegistrationRequestSchema,
            request,
            'registro de encargado'
        );
        return parseContract(
            managerRegistrationResponseSchema,
            await this.api.post('/usuarios/encargado', payload),
            'POST /usuarios/encargado'
        );
    }

    async generateBusiness(
        request: BusinessGenerationRequest
    ): Promise<BusinessGenerationResponse> {
        const payload = parseContract(
            businessGenerationRequestSchema,
            request,
            'generación de negocio'
        );
        return parseContract(
            businessGenerationResponseSchema,
            await this.api.post('/sucursales/generar', payload),
            'POST /sucursales/generar'
        );
    }

    async getContext(): Promise<BusinessContextResponse> {
        return parseContract(
            businessContextResponseSchema,
            await this.api.get('/encargado_sucursal'),
            'GET /encargado_sucursal'
        );
    }

    async getSidebarCounts(): Promise<SidebarCountsResponse> {
        return parseContract(
            sidebarCountsResponseSchema,
            await this.api.get('/encargado_sucursal/sidebar_counts'),
            'GET /encargado_sucursal/sidebar_counts'
        );
    }

    async validateManager(): Promise<boolean> {
        return parseContract(
            roleValidationResponseSchema,
            await this.api.get('/usuarios/validate_encargado'),
            'GET /usuarios/validate_encargado'
        );
    }

    async validateBusinessRole(): Promise<boolean> {
        return parseContract(
            roleValidationResponseSchema,
            await this.api.get('/usuarios/validate_negocio'),
            'GET /usuarios/validate_negocio'
        );
    }

    async getRubros(): Promise<RubrosResponse> {
        return parseContract(
            rubrosResponseSchema,
            await this.api.get('/rubros'),
            'GET /rubros'
        );
    }

    async getLocalidades(): Promise<LocalidadesResponse> {
        return parseContract(
            localidadesResponseSchema,
            await this.api.get('/localidades'),
            'GET /localidades'
        );
    }

    async getProvincias(): Promise<ProvinciasResponse> {
        return parseContract(
            provinciasResponseSchema,
            await this.api.get('/provincias'),
            'GET /provincias'
        );
    }
}
