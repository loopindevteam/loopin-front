export interface Sucursal {
    suc_id: number;
    neg_id: number;
    suc_nom: string;
    suc_dir: string;
    suc_cel: string;
    suc_url_foto: string;
    suc_relacion_puntos?: number | string;
    suc_color?: string;
    /** Estado de publicación: 9 publicado, 10 en revisión, 11 rechazado, 12 no publicado. */
    suc_est?: number;
    suc_activo?: number;
    suc_fecha_alta?: string;
    suc_fecha_baja?: string | null;
    suc_prefix?: string;
    rub_id?: number;
    rub_nom?: string;
    loc_id?: number;
    loc_nom?: string;
    pro_id?: number;
}

export interface Negocio {
    neg_id: number;
    neg_nom: string;
    neg_url_foto: string;
    neg_color: string;
    neg_fecha_alta: string;
    neg_fecha_baja: string | null;
    neg_activo: number;
}

export interface ComercioEncargadoResponse {
    sucursal: Sucursal;
    mensaje: string;
}