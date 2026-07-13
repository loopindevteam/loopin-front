/** Rango de fechas para endpoints del dashboard (YYYY-MM-DD). */
export type DashboardDateRange = {
    fecha_desde: string;
    fecha_hasta: string;
};

export type MontoGeneradoResponse = {
    monto_generado: number;
    mensaje: string;
};

export type MontoRecurrentesResponse = {
    monto_recurrentes: number;
    mensaje: string;
};

export type TasaRetencionResponse = {
    tasa_retencion: number;
    clientes_recurrentes: number;
    total_clientes: number;
    mensaje: string;
};

export type TasaCanjeResponse = {
    tasa_canje: number;
    puntos_emitidos: number;
    puntos_canjeados: number;
    mensaje: string;
};

export type FrecuenciaCompraResponse = {
    frecuencia_compra_dias: number | null;
    mensaje: string;
};

export type TopClienteItem = {
    usu_cli_dni: string;
    cli_nom: string | null;
    cli_ape: string | null;
    cantidad_compras: number;
    monto_total: number;
};

export type TopClientesResponse = {
    top_clientes: TopClienteItem[];
    mensaje: string;
};

export type RangoVisitasLabel =
    | "1 vez"
    | "2-5 veces"
    | "6-10 veces"
    | "mas de 10 veces";

export type DistribucionVisitaItem = {
    rango_visitas: RangoVisitasLabel;
    cantidad_clientes: number;
};

export type DistribucionVisitasResponse = {
    distribucion_visitas: DistribucionVisitaItem[];
    mensaje: string;
};

export type DashboardMetricsDateBundle = {
    monto: MontoGeneradoResponse;
    montoRecurrentes: MontoRecurrentesResponse;
    tasaCanje: TasaCanjeResponse;
    topClientes: TopClientesResponse;
    distribucion: DistribucionVisitasResponse;
};

export type DashboardMetricsHistoricalBundle = {
    retencion: TasaRetencionResponse;
    frecuencia: FrecuenciaCompraResponse;
};
