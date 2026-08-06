import { ApiClient } from '@/api/client';
import { Tarjeta } from '@/types/canje';

export interface TarjetaApiResponse {
    tarjetas: Tarjeta[];
    mensaje: string;
}

export interface HistorialItem {
    tra_tip_nom: string;
    his_tar_puntos_trans: number;
    his_tar_saldo_anterior: number;
    his_tar_saldo_nuevo: number;
    his_tar_fecha_trans: string;
}

export interface HistorialTarjetaResponse {
    historial_tarjeta: HistorialItem[];
    mensaje: string;
}

export interface TarjetaEndpoints {
    getActivas: string;
    getInactivas: string;
    getById: string;
    getByCliente: string;
    CreateTarjeta: string;
    historialTarjeta: string;
    historialTarjetaEncargado: string; // Endpoint para encargado
}

export class TarjetaService {
    private api: ApiClient;
    private endpoints: TarjetaEndpoints;

    constructor(
        apiBaseURL?: string,
        endpoints?: Partial<TarjetaEndpoints>
    ) {
        const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
        this.api = new ApiClient(baseURL);
        this.endpoints = {
            getActivas: '/tarjetas/1',
            getInactivas: '/tarjetas/0',
            getById: '/tarjetas/:id',
            getByCliente: '/tarjetas/cliente/:clienteId',
            historialTarjeta: '/historial_tarjeta/:id_tarjeta',
            historialTarjetaEncargado: '/encargado_sucursal/historial_tarjeta/:id_tarjeta',
            CreateTarjeta: '/tarjeta',
            ...endpoints
        };
    }

    async getTarjetas(activas: boolean = true): Promise<TarjetaApiResponse> {
        const endpoint = activas ? this.endpoints.getActivas : this.endpoints.getInactivas;
        return this.api.get(endpoint);
    }

    async getTarjetaById(id: number): Promise<Tarjeta> {
        const endpoint = this.endpoints.getById.replace(':id', id.toString());
        return this.api.get(endpoint);
    }

    async getTarjetasByCliente(clienteId: number): Promise<TarjetaApiResponse> {
        const endpoint = this.endpoints.getByCliente.replace(':clienteId', clienteId.toString());
        return this.api.get(endpoint);
    }

    async createTarjeta(suc_id: number, neg_id: number): Promise<TarjetaApiResponse> { 
        const endpoint = this.endpoints.CreateTarjeta;
        return this.api.post(endpoint, { suc_id, neg_id });
    }

    /** Reactiva (1) o desactiva (0) la tarjeta del cliente en la sucursal del token. */
    async updateEstadoTarjeta(
        cliId: number,
        estado: 0 | 1
    ): Promise<{ mensaje: string }> {
        return this.api.put(`/tarjetas/${cliId}/${estado}`, {});
    }

    async getHistorialTarjeta(id_tarjeta: number): Promise<HistorialTarjetaResponse> {
        const endpoint = this.endpoints.historialTarjeta.replace(':id_tarjeta', id_tarjeta.toString());
        return this.api.get(endpoint);
    }

    // Método para obtener historial desde el endpoint del encargado
    async getHistorialTarjetaEncargado(id_tarjeta: number): Promise<HistorialTarjetaResponse> {
        const endpoint = this.endpoints.historialTarjetaEncargado.replace(':id_tarjeta', id_tarjeta.toString());
        return this.api.get(endpoint);
    }
}