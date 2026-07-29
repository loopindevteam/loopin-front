import { parseContract } from '@/api/contract';
import { resolveApiTransport, type ApiTransport } from '@/api/transport';
import {
    terminosAceptacionRequestSchema,
    terminosAceptacionResponseSchema,
    terminosActualResponseSchema,
    terminosEstadoResponseSchema,
    type TerminosAceptacionRequest,
    type TerminosAceptacionResponse,
    type TerminosActualResponse,
    type TerminosEstadoResponse,
} from '@/types/domain/terminos';

export class TerminosApi {
    private readonly api: ApiTransport;

    constructor(input?: ApiTransport | string) {
        this.api = resolveApiTransport(input);
    }

    async getActual(): Promise<TerminosActualResponse> {
        return parseContract(
            terminosActualResponseSchema,
            await this.api.get('/terminos/actual'),
            'GET /terminos/actual'
        );
    }

    async getEstado(): Promise<TerminosEstadoResponse> {
        return parseContract(
            terminosEstadoResponseSchema,
            await this.api.get('/usuarios/terminos/estado'),
            'GET /usuarios/terminos/estado'
        );
    }

    async aceptar(
        request: TerminosAceptacionRequest
    ): Promise<TerminosAceptacionResponse> {
        const payload = parseContract(
            terminosAceptacionRequestSchema,
            request,
            'aceptación de términos'
        );
        return parseContract(
            terminosAceptacionResponseSchema,
            await this.api.post('/usuarios/terminos/aceptaciones', payload),
            'POST /usuarios/terminos/aceptaciones'
        );
    }
}
