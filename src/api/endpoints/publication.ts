import { createCursorPaginationSearchParams } from '@/api/cursorPagination';
import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    publicationDecisionRequestSchema,
    publicationMessageResponseSchema,
    publicationRequestDetailResponseSchema,
    publicationRequestsQuerySchema,
    publicationRequestsResponseSchema,
    publishProductResponseSchema,
    requestBusinessPublicationRequestSchema,
    type PublicationDecisionRequest,
    type PublicationMessageResponse,
    type PublicationRequestDetailResponse,
    type PublicationRequestsQuery,
    type PublicationRequestsResponse,
    type PublishProductResponse,
    type RequestBusinessPublicationRequest,
} from '@/types/domain/publication';

function buildRequestsPath(query: PublicationRequestsQuery = {}): string {
    const params = publicationRequestsQuerySchema.parse(query);
    const search = createCursorPaginationSearchParams({
        cursor: params.cursor ?? null,
        limite: params.limite ?? 20,
    });

    if (params.id_tip_sol != null) search.set('id_tip_sol', String(params.id_tip_sol));
    if (params.id_est_sol != null) search.set('id_est_sol', String(params.id_est_sol));
    if (params.q) search.set('q', params.q);
    if (params.desde) search.set('desde', params.desde);
    if (params.hasta) search.set('hasta', params.hasta);
    if (params.requiere_revision_manual != null) {
        search.set('requiere_revision_manual', String(params.requiere_revision_manual));
    }

    const qs = search.toString();
    return qs ? `/solicitud_publicacion?${qs}` : '/solicitud_publicacion';
}

export class PublicationApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getRequests(
        query: PublicationRequestsQuery = {}
    ): Promise<PublicationRequestsResponse> {
        return parseContract(
            publicationRequestsResponseSchema,
            await this.api.get(buildRequestsPath(query)),
            'GET /solicitud_publicacion'
        );
    }

    async getRequestDetail(
        requestId: number
    ): Promise<PublicationRequestDetailResponse> {
        return parseContract(
            publicationRequestDetailResponseSchema,
            await this.api.get(`/solicitud_publicacion/${requestId}`),
            'GET /solicitud_publicacion/{id}'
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
