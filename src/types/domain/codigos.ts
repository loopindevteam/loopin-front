import { CuponService } from "@/services/cupon.service";
import type { Tarjeta, TipoCanje } from "./tarjeta";
import { ClienteCompleto } from "./clienteCompleto";
import { Product } from "./product";
import { Negocio, Sucursal } from "./sucursal";

export interface CodigoCliente {
    cod_id?: number;
    tar_id?: number;
    pro_id: number;
    cod_publico: string;
    cod_est: string;
    cod_fecha_emision: string;
    /** @deprecated Prefer `can_fecha_canje` (campo real del GET /codigos_clientes). */
    cod_fecha_canje?: string | null;
    /** Fecha de canje desde `canje_clientes` (null en activos). */
    can_fecha_canje?: string | null;
    cod_fecha_expiracion?: string;
    usu_id?: number | null;
    res_id?: number;
    suc_id: number;
    neg_id: number;

    // Campos adicionales que puede devolver la API
    producto?: Product;
    tarjeta?: Tarjeta;
}

// Códigos de promoción
export interface CodigoPromocion {
    cod_prom_id: number;
    pro_id: number;
    neg_id: number;
    suc_id: number;
    cod_prom_publico: string; // Este es el código que escanea/escribe
    est_cod_id: number;
    cod_prom_fecha_emision: string;
    cod_prom_fecha_expiracion: string;
    cod_prom_usu_max: number;
    cod_prom_usu_id: number;
    tip_cod_id: number; // 2 = codigo promocion
    // Datos relacionados
    producto?: Product;
}

// Código de Puntos (nueva tabla codigos_puntos)
export interface CodigoPuntos {
    cod_pun_id: number;
    neg_id: number;
    suc_id: number;
    cod_pun_publico: string;
    est_cod_id: number;
    cod_pun_fecha_emision: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_uso_actual: number;
    cod_pun_cant: number; // cantidad de puntos que otorga
    cod_pun_usu_id: number;
    tip_cod_id: number; // Tipo de código
    // Datos relacionados
    negocio?: Negocio;
    sucursal?: Sucursal;
    estado?: EstadoCodigo;
}

// Estados de códigos
enum EstadoCodigo {
    INACTIVO = '0',
    ACTIVO = '1',
    USADO = '2'
}

// Tipos de código  
export interface TipoCodigo {
    tip_cod_id: number;
    tip_cod_nom: string;
    tip_cod_desc: string;
}

export interface ValidacionCodigo {
    existe: boolean;
    tipo: TipoCanje;
    codigo_cliente?: CodigoCliente;
    codigo_promocion?: CodigoPromocion;
    cliente?: ClienteCompleto;
    tarjeta?: Tarjeta;
    producto?: Product;
    mensaje: string;
    puede_canjear: boolean;
    razon_no_canje?: string;
    nro_ticket: string;
}

// Tipos unificados para manejo
export type TipoCupon = 'promocion' | 'puntos';

export interface CuponUnificado {
    id: number;
    tipo: TipoCupon;
    codigo_publico: string;
    fecha_emision: string;
    fecha_expiracion: string;
    uso_maximo: number;
    uso_actual: number;
    activo: boolean;

    // Para promociones
    producto?: Product;
    descuento_porcentaje?: number;

    // Para puntos
    cantidad_puntos?: number;

    // Comunes
    negocio?: Negocio;
    sucursal?: Sucursal;
    estado?: EstadoCodigo;
}

// Form data para crear cupones
export interface CuponFormStep1 {
    tipo: TipoCupon;
}

export interface CuponPromocionFormData {
    pro_id: number;
    neg_id: number;
    suc_id: number;
    cod_prom_fecha_expiracion: string;
    cod_prom_usu_max: number;
    descuento_porcentaje: number;
}

export interface CuponPuntosFormData {
    neg_id: number;
    suc_id: number;
    cod_pun_publico: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_cant: number;
}

// Endpoints
export interface CuponEndpoints {
    getAll: string;
    getById: string;
    createPromocion: string;
    createPuntos: string;
    update: string;
    delete: string;
    generateCode: string;
}

export interface CuponApiResponse {
    cupones: CuponUnificado[];
    total: number;
    mensaje: string;
}

// Tipos para la nueva API
export interface GenerarCodigoRequest {
    pro_id: number;
    neg_id: number;
    suc_id: number;
}

export interface GenerarCodigoResponse {
    mensaje: string;
    codigo_cupon: string;
}

export interface CodigoCliente {
    cod_publico: string;
    pro_id: number;
    neg_id: number;
    suc_id: number;
    pro_nom: string;
    pro_puntos_canje: string;
    suc_nom: string;
    /** Fecha de canje desde `canje_clientes` (null en activos). */
    can_fecha_canje?: string | null;
}

export interface CodigoPromocional {
    cod_prom_id?: number;
    cod_prom_publico: string;
    /** Texto del beneficio (ej. "20%", "3x2") para mostrar en cards */
    cod_prom_desc?: string | null;
    /** Título promocional canónico (listados / validación / historial). */
    cod_prom_nom: string;
    cod_prom_fecha_emision: string;
    cod_prom_fecha_expiracion: string;
    /** Usos restantes. */
    cod_prom_uso_max: number;
    /** Capacidad total actual (listado encargado). */
    cod_prom_cant_def?: number;
    est_cod_nom: string;
    pro_url_foto: string;
    suc_nom: string;
    cod_prom_tyc: string | null;
    /** Present on `GET /codigos_promocion/publicos`; use with suc_id as composite key. */
    neg_id?: number;
    suc_id?: number;
}

export interface CodigoPuntos {
    cod_pun_id: number;
    cod_pun_publico: string;
    cod_pun_fecha_emision: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_cant: number;
    est_cod_nom: string;
}

export interface CuponCumpleanos {
    cod_prom_publico: string;
    cod_prom_fecha_emision: string;
    cod_prom_fecha_expiracion: string;
    cod_prom_uso_max: number;
    cod_prom_nom: string;
    cod_prom_desc?: string | null;
    pro_url_foto: string;
    suc_nom: string;
    cod_prom_tyc: string | null;
}

export interface ApiResponseCumpleanos {
    cupones_cumpleanos: CuponCumpleanos[];
    /** Compatibilidad temporal con respuestas previas al contrato ASCII. */
    cupones_cumpleaños?: CuponCumpleanos[];
    mensaje: string;
}

export interface ApiResponsePromocional {
    codigos_promocionales: CodigoPromocional[];
    mensaje: string;
}

export interface ApiResponsePuntos {
    codigos_puntos: CodigoPuntos[];
    mensaje: string;
}

export type EstadoCupon = 'ACTIVO' | 'AGOTADO' | 'CANCELADO' | 'CANJEADO' | 'EXPIRADO' | 'PAUSADO';
export type TipoCuponView = 'promocional' | 'puntos' | 'todos';

export interface CuponView {
    id: string;
    cod_id?: number;
    tipo: 'promocional' | 'puntos';
    codigo_publico: string;
    fecha_emision: string;
    fecha_expiracion: string;
    uso_maximo: number;
    estado: EstadoCupon;
    // Campos específicos de promocional
    producto_nombre?: string;
    cod_prom_desc?: string | null;
    cod_prom_tyc?: string | null;
    /** Capacidad total (`cod_prom_cant_def`); no confundir con usos restantes. */
    cod_prom_cant_def?: number | null;
    pro_url_foto?: string | null;
    // Campos específicos de puntos
    cantidad_puntos?: number;
    esCumpleanos?: boolean;
}

export interface UseCuponesConfig {
    encargadoId: number;
    estadoPromocional?: number;
    estadoPuntos?: number;
    autoRefresh?: boolean;
    refreshInterval?: number;
    apiBaseURL?: string;
}

export interface UseCuponesReturn {
    // Estados principales
    cuponesPromocionales: CodigoPromocional[];
    cuponesPuntos: CodigoPuntos[];
    cuponesUnificados: CuponView[];

    // Estados de carga
    loadingPromocionales: boolean;
    loadingPuntos: boolean;
    loading: boolean;

    // Estados de error
    errorPromocionales: string | null;
    errorPuntos: string | null;
    error: string | null;

    // Filtros y vista
    tipoVista: TipoCuponView;
    setTipoVista: (tipo: TipoCuponView) => void;

    // Acciones
    refreshPromocionales: () => Promise<void>;
    refreshPuntos: () => Promise<void>;
    refreshAll: () => Promise<void>;

    // Instancia del servicio para uso externo si es necesario
    cuponService: CuponService;
}

export interface CreateCuponPromocionRequest {
    pro_id: number;
    cod_prom_nom: string;
    /** Código visible; el back lo exige — mismo valor que `cod_prom_nom` si no hay otro criterio */
    cod_prom_publico: string;
    cod_prom_desc: string;
    cod_prom_fecha_expiracion: string;
    cod_prom_uso_max: number;
    cod_prom_tyc: string;
}

export interface CreateCuponPromocionResponse {
    success: boolean;
    message: string;
    data?: unknown;
}

export interface UpdateEstadoRequest {
    cod_id: number;
    est_cod_id: number;
}

export interface UpdateEstadoResponse {
    success: boolean;
    message: string;
    data?: unknown;
}

export interface CreateCuponPuntosRequest {
    cod_pun_publico: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_cant: number;
}

export interface CreateCuponPuntosResponse {
    mensaje: string;
    codigo_cupon: string;
}

/**
 * Producto tipo `3` (cumpleaños) y su cupón único por sucursal.
 * `GET /codigos_promocion/cumple/encargado` — 404 si falta producto o cupón,
 * 409 si hay más de uno por datos históricos.
 */
export interface CumpleEncargadoConfig {
    cod_prom_id: number;
    pro_id: number;
    cod_prom_publico: string;
    /** Usos restantes. */
    cod_prom_uso_max: number;
    /** Cantidad inicial configurada en la última alta o renovación. */
    cod_prom_cant_def: number;
    cod_prom_fecha_emision: string;
    cod_prom_fecha_expiracion: string;
    est_cod_id: number;
    cod_prom_nom: string | null;
    cod_prom_desc: string | null;
    cod_prom_tyc: string | null;
    pro_nom: string;
    pro_url_foto: string;
    pro_tyc: string;
    pro_activo: boolean;
    /** 9=publicado, 10=en revisión, 11=rechazado, 12=borrador */
    pro_est: number;
}

export interface GetCumpleEncargadoResponse {
    mensaje: string;
    data: CumpleEncargadoConfig;
}

/**
 * `PUT /codigos_promocion/cumple/renovar` — exclusivo de encargado.
 * Omitir nombre/descripción/términos conserva su valor.
 * Nombre y descripción vacíos/null producen 422; solo `cod_prom_tyc: null` limpia TyC.
 * No enviar IDs ni expiración: la expiración queda fija en 01/01 del año siguiente.
 */
export interface RenovarCumpleRequest {
    cod_prom_publico: string;
    cod_prom_uso_max: number;
    cod_prom_nom?: string;
    cod_prom_desc?: string;
    cod_prom_tyc?: string | null;
}

export interface RenovarCumpleData {
    cod_prom_id: number;
    pro_id: number;
    cod_prom_publico: string;
    cod_prom_uso_max: number;
    cod_prom_fecha_expiracion: string;
    /** Siempre 1 (activo) tras renovar. */
    est_cod_id: number;
}

export interface RenovarCumpleResponse {
    mensaje: string;
    data: RenovarCumpleData;
}

/**
 * Body `PATCH /codigos_promocion/{id}` — editar cupón promocional común.
 * Todos opcionales; al menos un campo. No aplica a tip 3 (409).
 */
export interface PatchCodigoPromocionRequest {
    cod_prom_nom?: string;
    cod_prom_desc?: string;
    /** `null` limpia TyC. */
    cod_prom_tyc?: string | null;
    /** Capacidad total (no usos restantes). */
    cod_prom_cant_def?: number;
    /** Fecha futura; no `null`. */
    cod_prom_fecha_expiracion?: string;
}

export interface PatchCodigoPromocionData {
    cod_prom_id: number;
    cod_prom_publico: string;
    cod_prom_nom: string;
    cod_prom_desc: string;
    cod_prom_tyc: string | null;
    cod_prom_cant_def: number;
    cod_prom_uso_max: number;
    cod_prom_fecha_expiracion: string | null;
    est_cod_id: number;
}

export interface PatchCodigoPromocionResponse {
    mensaje: string;
    data: PatchCodigoPromocionData;
}

/** Body compartido por `PATCH /codigos_promocion/{id}/recargar` y `PATCH /codigos_puntos/{id}/recargar`. */
export interface RecargarCuponRequest {
    usos_a_agregar: number;
    /** Omitir conserva la fecha actual; si se envía debe ser futura y no `null`. */
    fecha_expiracion?: string;
}

export interface RecargarCuponPromocionData {
    cod_prom_id: number;
    usos_agregados: number;
    cod_prom_uso_max: number;
    cod_prom_cant_def: number;
    cod_prom_fecha_expiracion?: string | null;
    est_cod_id: number;
}

export interface RecargarCuponPromocionResponse {
    mensaje: string;
    data: RecargarCuponPromocionData;
}

export interface RecargarCuponPuntosData {
    cod_pun_id: number;
    usos_agregados: number;
    cod_pun_uso_max: number;
    cod_pun_cant_def: number;
    cod_pun_fecha_expiracion?: string | null;
    est_cod_id: number;
}

export interface RecargarCuponPuntosResponse {
    mensaje: string;
    data: RecargarCuponPuntosData;
}

export type RecargarCuponResponse = RecargarCuponPromocionResponse | RecargarCuponPuntosResponse;
