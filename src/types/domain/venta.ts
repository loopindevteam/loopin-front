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

/** Exactamente uno de `usu_cli_dni` | `cli_id` (contrato POST /compras/alta). */
export interface CompraFormData {
    usu_cli_dni?: string;
    cli_id?: number;
    com_nro_ticket: string;
    com_monto: number;
}

export type EstadoTarjetaSucursal = 'activa' | 'inactiva' | 'sin_tarjeta';

export type ClienteCompraSearchMode = 'dni' | 'cli_id' | 'nombre';

export interface ClienteCompraSearchResult {
    cli_id: number;
    cli_nom: string;
    cli_ape: string;
    dni_ultimos_3: string;
    estado_tarjeta_sucursal: EstadoTarjetaSucursal;
}

export interface ClienteCompraSearchResponse {
    mensaje: string;
    data: ClienteCompraSearchResult[];
}

export type ClienteCompraSearchPayload =
    | { dni: string }
    | { cli_id: number }
    | { nombre?: string; apellido?: string };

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