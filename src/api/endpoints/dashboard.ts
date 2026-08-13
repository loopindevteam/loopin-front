import { ApiClient } from "@/api/client";
import type { DashboardData } from "@/types/dashboard";
import type {
    DashboardDateRange,
    DistribucionVisitasResponse,
    FrecuenciaCompraResponse,
    MontoGeneradoResponse,
    MontoRecurrentesResponse,
    TasaCanjeResponse,
    TasaRetencionResponse,
    TopClientesResponse,
} from "@/types/dashboardMetrics";

const BASE = "/dashboard";

export class DashboardService {
    private api: ApiClient;

    constructor() {
        const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
        this.api = new ApiClient(baseURL);
    }

    private withDateQuery(path: string, range: DashboardDateRange): string {
        const q = new URLSearchParams({
            fecha_desde: range.fecha_desde,
            fecha_hasta: range.fecha_hasta,
        });
        return `${path}?${q.toString()}`;
    }

    getMontoGenerado(range: DashboardDateRange): Promise<MontoGeneradoResponse> {
        return this.api.get(this.withDateQuery(`${BASE}/monto_generado`, range));
    }

    getMontoRecurrentes(range: DashboardDateRange): Promise<MontoRecurrentesResponse> {
        return this.api.get(this.withDateQuery(`${BASE}/monto_recurrentes`, range));
    }

    getTasaRetencion(): Promise<TasaRetencionResponse> {
        return this.api.get(`${BASE}/tasa_retencion`);
    }

    getTasaCanje(range: DashboardDateRange): Promise<TasaCanjeResponse> {
        return this.api.get(this.withDateQuery(`${BASE}/tasa_canje`, range));
    }

    getFrecuenciaCompra(): Promise<FrecuenciaCompraResponse> {
        return this.api.get(`${BASE}/frecuencia_compra`);
    }

    getTopClientes(range: DashboardDateRange): Promise<TopClientesResponse> {
        return this.api.get(this.withDateQuery(`${BASE}/top_clientes`, range));
    }

    getDistribucionVisitas(range: DashboardDateRange): Promise<DistribucionVisitasResponse> {
        return this.api.get(this.withDateQuery(`${BASE}/distribucion_visitas`, range));
    }

    /** Legacy: quitar cuando Dashboard use useDashboardMetrics */
    getDashboardData(): Promise<DashboardData> {
        return this.api.get(BASE);
    }
}
