import { ClienteCompleto } from "./clienteCompleto";
import { CodigoCliente, CodigoPromocion } from "./codigos";
import { Product } from "./product";
import type { Tarjeta, TipoCanje } from "./tarjeta";

export type { Tarjeta, TipoCanje } from "./tarjeta";

// Registros de canjes
export interface CanjeCliente {
    can_id: number;
    can_fecha_canje: string;
    can_nro_ticket: string;
    cod_id: number;
    tar_id: number;
    cli_id: number;
    est_id: number;
    // Datos relacionados
    codigo?: CodigoCliente;
    cliente?: ClienteCompleto;
}

export interface CanjePromocion {
    can_prom_id: number;
    can_prom_fecha_canje: string;
    can_prom_nro_ticket: string;
    cod_prom_id: number;
    tar_id: number;
    cli_id: number;
    est_id: number;
    // Datos relacionados
    codigo?: CodigoPromocion;
    cliente?: ClienteCompleto;
}

export interface DatosCanje {
    dni_cliente: string;
    codigo: string;
    nro_ticket: string;
}

export interface ConfirmacionCanje {
    cliente: ClienteCompleto;
    producto: Product;
    tarjeta?: Tarjeta;
    tipo: TipoCanje;
    codigo_publico: string;
    puntos_necesarios?: number;
    puntos_disponibles?: number;
    es_promocion: boolean;
}

// Tipos unificados para vista
export type TipoHistorialCanje = 'encargado' | 'promocion' | 'puntos' | 'cliente';

export interface CanjeUnificado {
    id: string;
    tipo: TipoHistorialCanje;
    fecha_canje: string;
    nro_ticket?: string;
    codigo_publico: string;
    usu_dni: string;
    producto_nombre?: string;
    producto_img?: string;
    encargado_nombre?: string;
    puntos_trans?: number;
    saldo_anterior?: number;
    saldo_nuevo?: number;
}

// Interfaces para historial de canjes encargado
export interface HistorialCanjeEncargado {
    can_fecha_canje: string;
    can_nro_ticket: string;
    usu_dni: string;
    es_nom: string;
    es_ape: string;
    pro_nom: string;
    cod_publico?: string;
}

export interface HistorialCanjeEncargadoResponse {
    historial_canjes: HistorialCanjeEncargado[];
    mensaje: string;
}

// Interfaces para historial de canjes promocionales
export interface HistorialCanjePromocion {
    can_prom_fecha_canje: string;
    can_prom_nro_ticket: string;
    usu_dni: string;
    cod_prom_publico: string;
    cod_prom_nom: string;
    cod_prom_desc?: string | null;
    cod_prom_tyc?: string | null;
    cod_prom_fecha_expiracion?: string | null;
    es_nom: string;
    es_ape: string;
}

export interface HistorialCanjePromocionResponse {
    historial_canjes: HistorialCanjePromocion[];
    mensaje: string;
}

// Interfaces para historial de canjes de puntos
export interface HistorialCanjePuntos {
    can_pun_fecha_canje: string;
    cod_pun_publico: string;
    usu_dni: string;
}

export interface HistorialCanjePuntosResponse {
    historial_canjes: HistorialCanjePuntos[];
    mensaje: string;
}

// Interfaces para historial de cliente
export interface HistorialCanjeCliente {
    pro_nom?: string;
    can_nro_ticket?: string;
    can_fecha_canje: string;
}

export interface HistorialCanjeClienteResponse {
    historial_canjes: HistorialCanjeCliente[];
    mensaje: string;
}

// Interfaces para historial de tarjeta
export interface HistorialTarjeta {
    tra_tip_nom: string;
    his_tar_puntos_trans: number;
    his_tar_saldo_anterior: number;
    his_tar_saldo_nuevo: number;
    his_tar_fecha_trans: string;
}

export interface HistorialTarjetaResponse {
    historial_tarjeta: HistorialTarjeta[];
    mensaje: string;
}

// Interfaces para canjear códigos
export interface CanjearCodigoClienteRequest {
    usu_dni: string;
    cod_publico: string;
    cod_nro_ticket: string;
}

export interface CanjearCodigoPromocionRequest {
    usu_dni: string;
    cod_publico: string;
    cod_nro_ticket: string;
}

export interface CanjearCodigoPuntosRequest {
    cod_pun_publico: string;
}

// Respuestas genéricas de canje
export interface CanjeResponse {
    success: boolean;
    mensaje: string;
    data?: unknown;
}

// Nuevos tipos para validación
export interface ValidarCodigoPromocionResponse {
    codigo_promocional: {
        cod_prom_publico: string;
        cod_prom_fecha_emision: string;
        cod_prom_uso_max: number;
        cod_prom_nom: string;
        cod_prom_desc?: string | null;
        est_cod_nom: string;
        cod_prom_tyc: string | null;
    };
    cliente: {
        cli_nom: string;
        cli_ape: string;
        cli_fec_nac: string;
        cli_dni: string;
    };
    mensaje: string;
}

export interface ValidarCodigoClienteResponse {
    codigo_cliente: {
        cli_nom: string;
        cli_ape: string;
        cli_fec_nac: string;
        cli_dni: string;
        est_cod_nom: string;
        pro_nom: string;
    };
    mensaje: string;
}

