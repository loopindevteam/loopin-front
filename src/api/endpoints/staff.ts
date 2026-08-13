import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    businessUserProfileResponseSchema,
    businessStaffListResponseSchema,
    createBusinessUserRequestSchema,
    createBusinessUserResponseSchema,
    updateBusinessUserStatusRequestSchema,
    updateBusinessUserStatusResponseSchema,
    type BusinessStaffListResponse,
    type BusinessUserProfileResponse,
    type CreateBusinessUserRequest,
    type CreateBusinessUserResponse,
    type UpdateBusinessUserStatusRequest,
    type UpdateBusinessUserStatusResponse,
} from '@/types/domain/staff';
import { STAFF_LIST_ENABLED } from '@/lib/business/staff/staffListConstants';

export class StaffApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async createUser(
        request: CreateBusinessUserRequest
    ): Promise<CreateBusinessUserResponse> {
        const payload = parseContract(
            createBusinessUserRequestSchema,
            request,
            'alta de usuario de negocio'
        );
        return parseContract(
            createBusinessUserResponseSchema,
            await this.api.post('/usuarios/negocio', payload),
            'POST /usuarios/negocio'
        );
    }

    async recordLogin(): Promise<{ mensaje: string }> {
        return this.api.post('/usuarios/login', {});
    }

    async getProfile(): Promise<BusinessUserProfileResponse> {
        return parseContract(
            businessUserProfileResponseSchema,
            await this.api.get('/usuarios/ver_perfil'),
            'GET /usuarios/ver_perfil'
        );
    }

    async listStaff(): Promise<BusinessStaffListResponse> {
        if (!STAFF_LIST_ENABLED) {
            throw new Error('GET /usuarios/negocio no está habilitado en el frontend');
        }
        return parseContract(
            businessStaffListResponseSchema,
            await this.api.get('/usuarios/negocio'),
            'GET /usuarios/negocio'
        );
    }

    async updateStaffStatus(
        usuId: string,
        request: UpdateBusinessUserStatusRequest
    ): Promise<UpdateBusinessUserStatusResponse> {
        const payload = parseContract(
            updateBusinessUserStatusRequestSchema,
            request,
            'estado de usuario de negocio'
        );
        return parseContract(
            updateBusinessUserStatusResponseSchema,
            await this.api.patch(`/usuarios/negocio/${usuId}`, payload),
            'PATCH /usuarios/negocio/{usu_id}'
        );
    }
}
