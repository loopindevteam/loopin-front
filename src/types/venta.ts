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

export interface ComprasHistorialResponse {
    compras: Compra[];
    mensaje: string;
}

export interface CompraFormData {
    usu_cli_dni: string;
    com_nro_ticket: string;
    com_monto: number;
}

export interface CompraAltaResponse {
    mensaje: string;
    [key: string]: any; 
}

export interface CompraAnularResponse {
    mensaje: string;
    [key: string]: any;
}

export interface CompraApiError {
    detail: string;
}