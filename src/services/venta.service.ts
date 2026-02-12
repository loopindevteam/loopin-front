import { ApiClient } from '@/api/api';
import { CompraAltaResponse, CompraFormData, ComprasHistorialResponse, CompraAnularResponse } from '@/types/venta';
import { logger } from '@/utils/logger';

export class VentaService {
    private api: ApiClient;

    constructor(apiBaseURL?: string) {
        const baseURL = apiBaseURL || process.env.NEXT_PUBLIC_API_BASE_URL || '';
        this.api = new ApiClient(baseURL);
    }

    async getVentas(): Promise<ComprasHistorialResponse> {
        return this.api.get("/compras/historial");
    }

    async createVenta(data: CompraFormData): Promise<CompraAltaResponse> {
        return this.api.post("/compras/alta", data);
    }

    async anularVenta(idCompra: number): Promise<CompraAnularResponse> {
        logger.log('🔴 [VentaService] anularVenta - ID recibido:', idCompra);
        logger.log('🔴 [VentaService] Endpoint:', `/compras/anular/${idCompra}`);
        
        try {
            const result = await this.api.post<CompraAnularResponse>(`/compras/anular/${idCompra}`, {});
            logger.log('✅ [VentaService] Respuesta exitosa:', result);
            return result;
        } catch (error) {
            logger.error('❌ [VentaService] Error en anularVenta:', error);
            throw error;
        }
    }
}