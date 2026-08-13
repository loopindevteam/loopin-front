import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    complianceResponseSchema,
    type ComplianceResponse,
} from '@/types/domain/compliance';

export class ComplianceApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getCompliance(): Promise<ComplianceResponse> {
        return parseContract(
            complianceResponseSchema,
            await this.api.post('/sucursal/compliance', {}),
            'POST /sucursal/compliance'
        );
    }

    async refreshCompliance(): Promise<ComplianceResponse> {
        return parseContract(
            complianceResponseSchema,
            await this.api.post('/sucursal/compliance/refresh', {}),
            'POST /sucursal/compliance/refresh'
        );
    }
}
