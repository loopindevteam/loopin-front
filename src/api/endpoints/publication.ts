import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    publicationDecisionRequestSchema,
    publicationMessageResponseSchema,
    publicationRequestsResponseSchema,
    publishProductResponseSchema,
    requestBusinessPublicationRequestSchema,
    type PublicationDecisionRequest,
    type PublicationMessageResponse,
    type PublicationRequestsResponse,
    type PublishProductResponse,
    type RequestBusinessPublicationRequest,
} from '@/types/domain/publication';

export class PublicationApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getRequests(): Promise<PublicationRequestsResponse> {
        return parseContract(
            publicationRequestsResponseSchema,
            await this.api.get('/solicitud_publicacion'),
            'GET /solicitud_publicacion'
        );
    }

    async publishProduct(productId: number): Promise<PublishProductResponse> {
        return parseContract(
            publishProductResponseSchema,
            await this.api.post(`/productos/${productId}/publicar`, {}),
            'POST /productos/{id}/publicar'
        );
    }

    async requestBusinessPublication(
        request: RequestBusinessPublicationRequest
    ): Promise<PublicationMessageResponse> {
        const payload = parseContract(
            requestBusinessPublicationRequestSchema,
            request,
            'solicitud de publicación'
        );
        return parseContract(
            publicationMessageResponseSchema,
            await this.api.post('/solicitud_publicacion', payload),
            'POST /solicitud_publicacion'
        );
    }

    async approve(
        requestId: number,
        request: PublicationDecisionRequest
    ): Promise<PublicationMessageResponse> {
        const payload = parseContract(
            publicationDecisionRequestSchema,
            request,
            'aprobación de publicación'
        );
        return parseContract(
            publicationMessageResponseSchema,
            await this.api.post(`/solicitud_publicacion/${requestId}/aprobar`, payload),
            'POST /solicitud_publicacion/{id}/aprobar'
        );
    }

    async reject(
        requestId: number,
        request: PublicationDecisionRequest
    ): Promise<PublicationMessageResponse> {
        const payload = parseContract(
            publicationDecisionRequestSchema,
            request,
            'rechazo de publicación'
        );
        return parseContract(
            publicationMessageResponseSchema,
            await this.api.post(`/solicitud_publicacion/${requestId}/rechazar`, payload),
            'POST /solicitud_publicacion/{id}/rechazar'
        );
    }
}
