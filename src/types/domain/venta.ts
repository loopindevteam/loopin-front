export interface Compra {
    com_id: number;
    com_nro_ticket: string;
    com_monto: number;
    com_fecha_compra: string;
    com_puntos_otorgados: number;
    com_estado: number; // 7 - ANULADA, 8 - CONFIRMADA
    usu_cli_dni: string;
    com_fecha_anulacion?: string | null;
}

export interface VentasPaginationMeta {
    limite: number;
    hay_mas: boolean;
    siguiente_cursor: number | null;
    total?: number;
}

export interface ComprasHistorialResponse {
    compras: Compra[];
    mensaje: string;
    paginacion?: VentasPaginationMeta;
}

export interface CompraFormData {
    usu_cli_dni: string;
    com_nro_ticket: string;
    com_monto: number;
}

export interface CompraAltaResponse {
    mensaje: string;
    [key: string]: unknown;
}

export interface CompraAnularResponse {
    mensaje: string;
    [key: string]: unknown;
}

export interface CompraApiError {
    detail: string;
}